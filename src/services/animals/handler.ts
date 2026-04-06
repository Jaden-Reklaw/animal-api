import { APIGatewayProxyEvent, APIGatewayProxyResult, Context } from "aws-lambda";
import { HttpMethod } from "../../enums/httpMethod";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { getAnimals, getAnimal, postAnimal, updateAnimal, deleteAnimal } from "./data";
import { JSONError, MissingFieldError } from "../../errors/error";
import { addCorsHeader } from "../../utils/corUtil";

const ddbClient = new DynamoDBClient({});
const ddbDocClient = DynamoDBDocumentClient.from(ddbClient);

export const handler = async (
    event: APIGatewayProxyEvent,
    context: Context
): Promise<APIGatewayProxyResult> => {
    let response: APIGatewayProxyResult;

    try {
        switch (event.httpMethod) {
            case HttpMethod.GET:
                if (event.queryStringParameters && 'id' in event.queryStringParameters)
                    response = await getAnimal(event, ddbDocClient);
                else
                    response = await getAnimals(ddbDocClient);
                break;
            case HttpMethod.POST:
                response = await postAnimal(event, ddbDocClient);
                break;
            case HttpMethod.PUT:
                response = await updateAnimal(event, ddbDocClient);
                break;
            case HttpMethod.DELETE:
                response = await deleteAnimal(event, ddbDocClient);
                break;
            default:
                response = {
                    statusCode: 400,
                    body: JSON.stringify({ message: "Handling unknown HTTP method" }),
                };
                break;
        }
    } catch (error) {
        console.error("Error handling request:", error);
        if (error instanceof MissingFieldError) {
            response = {
                statusCode: 400,
                body: JSON.stringify({ message: error.message }),
            };
        } else if (error instanceof JSONError) {
            response = {
                statusCode: 400,
                body: JSON.stringify({ message: error.message }),
            };
        } else {
            response = {
                statusCode: 500,
                body: JSON.stringify({ message: error.message }),
            };
        }
    } finally {
        console.log("Request processing completed.");
    }

    addCorsHeader(response!);
    return response!;

}