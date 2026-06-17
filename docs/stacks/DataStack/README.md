# DataStack

`DataStack` creates the shared data resources used by the backend and authentication stacks.

Source file: `src/infra/stacks/DataStack.ts`

## Resources Built

| Resource | CDK construct | Purpose |
| --- | --- | --- |
| `AnimalPhotos` | `aws-s3.Bucket` | Stores animal photo objects. |
| `AnimalsTable` | `aws-dynamodb.Table` | Stores animal records by `id`. |
| `AnimalPhotosBucketName` | `CfnOutput` | Exposes the photo bucket name after deployment. |

## How It Is Built

1. The stack gets a unique suffix from `getSuffixFromStack(this)`.
2. It creates an S3 bucket named `animal-photos-${suffix}`.
3. The bucket allows `HEAD`, `GET`, and `PUT` through CORS from any origin.
4. The bucket is configured with `ObjectOwnership.OBJECT_WRITER`.
5. Public access blocks are disabled, which allows object ACL and policy behavior needed by the app.
6. It outputs the bucket name with `AnimalPhotosBucketName`.
7. It creates a DynamoDB table named `animals-table-${suffix}`.
8. The table uses `id` as its string partition key.
9. The table has `RemovalPolicy.DESTROY`, which means it is deleted when the stack is destroyed.

## Public Properties

```ts
public readonly animalsTable: ITable;
public readonly photosBucket: IBucket;
```

These properties make the table and bucket available to other stacks without making those stacks recreate or discover the resources.

## Shared With Other Stacks

| Shared resource | Consumer | How it is used |
| --- | --- | --- |
| `animalsTable` | `LambdaStack` | Passed into `LambdaStackProps` so the Lambda gets the table name in `TABLE_NAME` and IAM permissions for DynamoDB actions. |
| `photosBucket` | `AuthStack` | Passed into `AuthStackProps` so the admin role can write objects to the photo bucket. |

## Dependency Flow

```mermaid
flowchart LR
    DataStack["DataStack"]
    AnimalsTable["AnimalsTable\nDynamoDB"]
    PhotosBucket["AnimalPhotos\nS3 bucket"]
    LambdaStack["LambdaStack"]
    AuthStack["AuthStack"]

    DataStack --> AnimalsTable
    DataStack --> PhotosBucket
    AnimalsTable -- "ITable" --> LambdaStack
    PhotosBucket -- "IBucket" --> AuthStack
```

## Operational Notes

- The table is intentionally easy to tear down because of `RemovalPolicy.DESTROY`; that is convenient for learning and development, but risky for production data.
- The bucket name must be globally unique, so the suffix helper is important.
- The bucket CORS settings support browser-based photo upload and retrieval workflows.

