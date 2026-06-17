# UIDeploymentStack

`UIDeploymentStack` deploys frontend build assets to S3 and serves them through CloudFront.

Source file: `src/infra/stacks/UIDeploymentStack.ts`

## Resources Built

| Resource | CDK construct | Purpose |
| --- | --- | --- |
| `UIDeploymentBucket` | `aws-s3.Bucket` | Stores built frontend files. |
| `AnimalFrontendDeployment` | `aws-s3-deployment.BucketDeployment` | Uploads files from the frontend `dist` folder to S3. |
| `AnimalFrontendDistribution` | `aws-cloudfront.Distribution` | Serves frontend assets over HTTPS. |
| `AnimalFrontendUrl` | `CfnOutput` | Outputs the CloudFront distribution domain name. |

## Inputs

This stack does not currently consume resources from other stacks.

## How It Is Built

1. The stack gets a unique suffix from `getSuffixFromStack(this)`.
2. It creates an S3 bucket named `animal-fe-${suffix}`.
3. It computes the frontend build path:

```ts
join(__dirname, '..', '..', '..', '..', 'animal-fe', 'dist')
```

4. It creates a `BucketDeployment` using `Source.asset(uiDir)`.
5. The deployment uploads frontend assets into `UIDeploymentBucket`.
6. It creates a CloudFront distribution with `index.html` as the default root object.
7. The distribution uses `S3BucketOrigin.withOriginAccessControl(deploymentBucket)`.
8. HTTP traffic is redirected to HTTPS.
9. The distribution domain name is output as `AnimalFrontendUrl`.

## Shared With Other Stacks

This stack does not share resources with other stacks in the current implementation.

## Dependency Flow

```mermaid
flowchart TD
    UIDeploymentStack["UIDeploymentStack"]
    Dist["animal-fe/dist"]
    Bucket["UIDeploymentBucket\nS3"]
    Deployment["AnimalFrontendDeployment"]
    Distribution["AnimalFrontendDistribution\nCloudFront"]
    Output["AnimalFrontendUrl"]

    UIDeploymentStack --> Bucket
    Dist --> Deployment
    Deployment --> Bucket
    Bucket --> Distribution
    Distribution --> Output
```

## Operational Notes

- The frontend must be built before deployment so `animal-fe/dist` contains the static assets.
- The current `if (!uiDir)` check only verifies that the string exists, not that the directory exists on disk.
- This stack is independent from the API stacks, so the frontend deployment can evolve separately from backend resources.

