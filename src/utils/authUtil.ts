import { Amplify } from 'aws-amplify'
import { SignInOutput, fetchAuthSession, signIn } from "@aws-amplify/auth";
import { CognitoIdentityClient } from "@aws-sdk/client-cognito-identity";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-provider-cognito-identity";

const awsRegion = process.env.AWS_REGION || 'us-east-2';
const userPoolId = requireEnv('COGNITO_USER_POOL_ID');
const userPoolClientId = requireEnv('COGNITO_USER_POOL_CLIENT_ID');
const identityPoolId = requireEnv('COGNITO_IDENTITY_POOL_ID');

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`${name} environment variable is required`);
    }
    return value;
}

Amplify.configure({
    Auth: {
        Cognito: {
            userPoolId,
            userPoolClientId,
            identityPoolId
        }
    }
})

export class AuthUtil {

    public async login(userName: string, password: string) {
        const signInOutput: SignInOutput = await signIn({
            username: userName,
            password: password,
            options: {
                authFlowType: 'USER_PASSWORD_AUTH'
            }
        });
        return signInOutput;
    }

    public async getAccessToken() {
        const authSession = await fetchAuthSession();
        return authSession.tokens?.accessToken?.toString();
    }

    /**
     * call only after login
     */
    public async getIdToken() {
        const authSession = await fetchAuthSession();
        return authSession.tokens?.idToken?.toString();
    }

    public async generateTemporaryCredentials(jswtToken?: string) {

        const cognitoIdentityPool = `cognito-idp.${awsRegion}.amazonaws.com/${userPoolId}`;
        const cognitoIdentity = new CognitoIdentityClient({
            credentials: fromCognitoIdentityPool({
                identityPoolId,
                logins: {
                    [cognitoIdentityPool]: jswtToken!
                }
            })
        });
        const credentials = await cognitoIdentity.config.credentials();
        return credentials
    }

}
