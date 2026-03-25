import { Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { LambdaIntegration } from 'aws-cdk-lib/aws-apigateway';
import { ITable } from 'aws-cdk-lib/aws-dynamodb';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import path = require('path');
import { Effect, PolicyStatement } from 'aws-cdk-lib/aws-iam';

interface LambdaStackProps extends StackProps {
    animalsTable: ITable;
}

export class LambdaStack extends Stack {

    public readonly animalsLambdaIntegration: LambdaIntegration;

    constructor(scope: Construct, id: string, props: LambdaStackProps) {
        super(scope, id, props);

        /**
         * Create a Lambda function for handling animal-related API requests. 
         * The function is defined using NodejsFunction, which allows us to write the 
         * function code in TypeScript and have it automatically transpiled. 
         * The function has access to the DynamoDB table through environment variables 
         * and is granted permissions to perform necessary operations on the table.
         */
        const animalsLambda = new NodejsFunction(this, 'AnimalsLambda', {
            runtime: Runtime.NODEJS_22_X,
            handler: 'handler',
            entry: path.resolve(__dirname, '../../services/animals/handler.ts'),
            environment: {
                TABLE_NAME: props.animalsTable.tableName
            }
        });

        /**
         * Grant the Lambda function permissions to perform necessary operations on the DynamoDB table. 
         * This includes permissions for PutItem, Scan, GetItem, UpdateItem, and DeleteItem actions on the table.
         */
        animalsLambda.addToRolePolicy(new PolicyStatement({
            effect: Effect.ALLOW,
            resources: [props.animalsTable.tableArn],
            actions: [
                'dynamodb:PutItem',
                'dynamodb:Scan',
                'dynamodb:GetItem',
                'dynamodb:UpdateItem',
                'dynamodb:DeleteItem'
            ]
        }))

        // Create a Lambda integration for the API Gateway to connect it with the Lambda function.
        this.animalsLambdaIntegration = new LambdaIntegration(animalsLambda);
    }
}