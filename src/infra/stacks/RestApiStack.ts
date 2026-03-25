import { Stack, StackProps } from 'aws-cdk-lib';
import { LambdaIntegration, RestApi, CognitoUserPoolsAuthorizer, AuthorizationType, MethodOptions } from 'aws-cdk-lib/aws-apigateway';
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

        // Create a REST API using API Gateway and integrate it with the Lambda function for handling animal-related API requests.
        const api = new RestApi(this, 'AnimalsApi');

        const authorizer = new CognitoUserPoolsAuthorizer(this, 'AnimalsApiAuthorizer', {
            cognitoUserPools: [props.userPool],
            identitySource: 'method.request.header.Authorization'
        });
        authorizer._attachToApi(api);

        const optionsWithAuth: MethodOptions = {
            authorizationType: AuthorizationType.COGNITO,
            authorizer: {
                authorizerId: authorizer.authorizerId
            }
        };

        // Create a resource for the /animals endpoint and add methods for GET, POST, PUT, and DELETE operations, 
        // all integrated with the Lambda function.
        const animalsResource = api.root.addResource('animals');
        animalsResource.addMethod('GET', props.animalsLambdaIntegration, optionsWithAuth);
        animalsResource.addMethod('POST', props.animalsLambdaIntegration, optionsWithAuth);
        animalsResource.addMethod('PUT', props.animalsLambdaIntegration, optionsWithAuth);
        animalsResource.addMethod('DELETE', props.animalsLambdaIntegration, optionsWithAuth);
    }
}