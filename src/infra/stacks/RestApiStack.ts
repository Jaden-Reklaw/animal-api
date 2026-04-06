import { Stack, StackProps } from 'aws-cdk-lib';
import { LambdaIntegration, RestApi, CognitoUserPoolsAuthorizer, AuthorizationType, MethodOptions, ResourceOptions, Cors } from 'aws-cdk-lib/aws-apigateway';
import { IUserPool } from 'aws-cdk-lib/aws-cognito';
import { Construct } from 'constructs';

/**
 * RestApiStack is responsible for creating the API Gateway REST API and integrating it with the Lambda function. 
 * It defines the /animals endpoint and sets up methods for GET, POST, PUT, and DELETE operations, all of which are 
 * integrated with the Lambda function that handles animal-related API requests.
 */
interface RestApiStackProps extends StackProps {
    animalsLambdaIntegration: LambdaIntegration,
    userPool: IUserPool
}

export class RestApiStack extends Stack {
    constructor(scope: Construct, id: string, props: RestApiStackProps) {
        super(scope, id, props);

        // Create a REST API using API Gateway and integrate it with 
        // the Lambda function for handling animal-related API requests.
        const api = new RestApi(this, 'AnimalsApi');

        // Set up a Cognito User Pools Authorizer to secure the API 
        // endpoints, using the provided user pool and specifying 
        // the identity source as the Authorization header.
        const authorizer = new CognitoUserPoolsAuthorizer(this, 'AnimalsApiAuthorizer', {
            cognitoUserPools: [props.userPool],
            identitySource: 'method.request.header.Authorization'
        });
        // Attach the authorizer to the API to ensure that all 
        // endpoints are protected and require authentication.
        authorizer._attachToApi(api);

        // Define method options for the API methods, specifying 
        // that they require Cognito authentication using the 
        // configured authorizer.
        const optionsWithAuth: MethodOptions = {
            authorizationType: AuthorizationType.COGNITO,
            authorizer: {
                authorizerId: authorizer.authorizerId
            }
        };

        // Define resource options for the API resource, 
        // enabling CORS preflight options to allow requests from any 
        // origin and support all HTTP methods.
        const optionsWithCors: ResourceOptions = {
            defaultCorsPreflightOptions: {
                allowOrigins: Cors.ALL_ORIGINS,
                allowMethods: Cors.ALL_METHODS
            }
        };

        // Create a resource for the /animals endpoint and add methods for GET, POST, PUT, and DELETE operations, 
        // all integrated with the Lambda function.
        const animalsResource = api.root.addResource('animals', optionsWithCors);
        animalsResource.addMethod('GET', props.animalsLambdaIntegration, optionsWithAuth);
        animalsResource.addMethod('POST', props.animalsLambdaIntegration, optionsWithAuth);
        animalsResource.addMethod('PUT', props.animalsLambdaIntegration, optionsWithAuth);
        animalsResource.addMethod('DELETE', props.animalsLambdaIntegration, optionsWithAuth);
    }
}