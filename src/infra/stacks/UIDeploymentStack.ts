import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { getSuffixFromStack } from '../../utils/stackUtil';
import { Bucket } from 'aws-cdk-lib/aws-s3';
import { join } from 'node:path';
import { BucketDeployment, Source } from 'aws-cdk-lib/aws-s3-deployment';
import { Distribution, ViewerProtocolPolicy } from 'aws-cdk-lib/aws-cloudfront';
import { S3BucketOrigin } from 'aws-cdk-lib/aws-cloudfront-origins';

export class UIDeploymentStack extends Stack {
    constructor(scope: Construct, id: string, props?: StackProps) {
        super(scope, id, props);

        // Generate a unique suffix for the S3 bucket name to ensure it is globally unique.
        const suffix = getSuffixFromStack(this);

        // Create an S3 bucket for deploying the UI assets, using the generated suffix to ensure a unique bucket name.
        const deploymentBucket = new Bucket(this, "UIDeploymentBucket", {
            bucketName: `animal-fe-${suffix}`,
        });

        // Define the path to the UI build output (dist folder) and deploy the UI assets to the S3 bucket.
        const uiDir = join(__dirname, '..', '..', '..', '..', 'animal-fe', 'dist');

        // Check if the UI directory exists before attempting to deploy. If it doesn't exist, log a warning and skip deployment.
        if (!uiDir) {
            console.warn('UI directory not found. Please ensure the UI has been built and the dist folder exists.');
            return;
        }

        // Deploy the UI assets from the specified directory to the S3 bucket using BucketDeployment.
        new BucketDeployment(this, 'AnimalFrontendDeployment', {
            destinationBucket: deploymentBucket,
            sources: [Source.asset(uiDir)],
        });

        // Create a CloudFront distribution that serves the UI assets from the S3 bucket, with the default root object set to index.html and viewer protocol policy set to redirect HTTP to HTTPS.
        const distribution = new Distribution(this, 'AnimalFrontendDistribution', {
            defaultRootObject: 'index.html',
            defaultBehavior: {
                origin: S3BucketOrigin.withOriginAccessControl(deploymentBucket),
                viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
            },
        });

        // Output the CloudFront distribution domain name as an output of the stack, which can be used to access the deployed UI.
        new CfnOutput(this, 'AnimalFrontendUrl', {
            value: distribution.distributionDomainName,
        });

    }

}