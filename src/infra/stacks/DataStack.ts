import { RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { AttributeType, ITable, Table } from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import { getSuffixFromStack } from '../../utils/stackUtil';

export class DataStack extends Stack {
    public readonly animalsTable: ITable;

    constructor(scope: Construct, id: string, props?: StackProps) {
        super(scope, id, props);

        // Get a suffix for the table name to ensure uniqueness across different environments
        const suffix = getSuffixFromStack(this);

        /**
         * Create DynamoDB table for animals with a partition key 'id' of type string. 
         * The table is set to be destroyed when the stack is deleted. 
         * The table name includes a suffix to ensure uniqueness across different environments.
         */
        this.animalsTable = new Table(this, 'AnimalsTable', {
            tableName: `animals-table-${suffix}`,
            partitionKey: { name: 'id', type: AttributeType.STRING },
            removalPolicy: RemovalPolicy.DESTROY
        });
    }
}