import 'dotenv/config';

export const config = {
	port: Number(process.env.PORT),
	secretKey: process.env.SECRET_KEY,
	accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN,
	adminUsername: process.env.ADMIN_USERNAME,
	adminPassword: process.env.ADMIN_PASSWORD,
};
