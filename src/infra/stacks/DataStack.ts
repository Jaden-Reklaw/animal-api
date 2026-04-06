import { CfnOutput, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { AttributeType, ITable, Table } from 'aws-cdk-lib/aws-dynamodb';
import { Bucket, BucketAccessControl, HttpMethods, ObjectOwnership } from 'aws-cdk-lib/aws-s3';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import { getSuffixFromStack } from '../../utils/stackUtil';

export class DataStack extends Stack {
    public readonly animalsTable: ITable;
    public readonly photosBucket: IBucket;

    constructor(scope: Construct, id: string, props?: StackProps) {
        super(scope, id, props);

        // Get a suffix for the table name to ensure uniqueness across different environments
        const suffix = getSuffixFromStack(this);

        this.photosBucket = new Bucket(this, 'AnimalPhotos', {
            bucketName: `animal-photos-${suffix}`,
            cors: [{
                allowedMethods: [
                    HttpMethods.HEAD,
                    HttpMethods.GET,
                    HttpMethods.PUT
                ],
                allowedOrigins: ['*'],
                allowedHeaders: ['*']
            }],
            // accessControl: BucketAccessControl.PUBLIC_READ, // currently not working,
            objectOwnership: ObjectOwnership.OBJECT_WRITER,
            blockPublicAccess: {
                blockPublicAcls: false,
                blockPublicPolicy: false,
                ignorePublicAcls: false,
                restrictPublicBuckets: false
            }
        });
        new CfnOutput(this, 'AnimalPhotosBucketName', {
            value: this.photosBucket.bucketName
        });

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