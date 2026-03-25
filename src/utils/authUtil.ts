import { Amplify } from 'aws-amplify'
import { SignInOutput, fetchAuthSession, signIn } from "@aws-amplify/auth";

const awsRegion = process.env.AWS_REGION || 'us-east-2';

Amplify.configure({
    Auth: {
        Cognito: {
            userPoolId: '',
            userPoolClientId: ''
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

}