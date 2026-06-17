import { AuthUtil } from "../src/utils/authUtil";
import { ListBucketsCommand, S3Client } from "@aws-sdk/client-s3";

async function testAuth() {
    const service = new AuthUtil();
    const loginResult = await service.login(
        process.env.TEST_USERNAME!,
        process.env.TEST_PASSWORD!
    );
    const idToken = await service.getIdToken();
    console.log('idToken:', idToken);
    // const credentials = await service.generateTemporaryCredentials(idToken);
    // console.log('credentials:', credentials);
    // const buckets = await listBuckets(credentials);
    // console.log('buckets:', buckets);
}

async function listBuckets(credentials: any) {
    const client = new S3Client({
        credentials: credentials
    });
    const command = new ListBucketsCommand({});
    const result = await client.send(command);
    return result;
}

testAuth();
