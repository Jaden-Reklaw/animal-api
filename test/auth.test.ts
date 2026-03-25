import { AuthUtil } from "../src/utils/authUtil";


async function testAuth() {
    const service = new AuthUtil();
    const loginResult = await service.login(
        'jordan.walker.test1',
        '_ECr27UC1oy*'
    );
    const idToken = await service.getIdToken();
    console.log(idToken);
}

testAuth();