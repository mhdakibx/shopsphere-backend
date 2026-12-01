import dotenv from 'dotenv'

dotenv.config();


if(!process.env.PORT){
    throw new Error("PORT Not Defined in Invironment Variable ");
}

if(!process.env.MONGO_URI){
    throw new Error("PORT Not Defined in Invironment Variable ");
}

if(!process.env.JWT_ACCESS_SECRET){
    throw new Error("JWT_ACCESS_SECRET Not Defined in Invironment Variable ");
}

if(!process.env.JWT_REFRESH_SECRET){
    throw new Error("JWT_REFRESH_SECRET Not Defined in Invironment Variable ");
}

if(!process.env.JWT_ACCESS_EXPIRES){
    throw new Error("JWT_ACCESS_EXPIRES Not Defined in Invironment Variable ");
}

if(!process.env.JWT_REFRESH_EXPIRES){
    throw new Error("JWT_REFRESH_EXPIRES Not Defined in Invironment Variable ");
}

if(!process.env.NODE_ENV){
    throw new Error("NODE_ENV Not Defined in Invironment Variable ");
}

if(!process.env.CLIENT_URL){
    throw new Error("CLIENT_URL Not Defined in Invironment Variable ");
}



const config = {
    PORT: process.env.PORT,
    MONGO_URI: process.env.MONGO_URI,
    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    JWT_ACCESS_EXPIRES: process.env.JWT_ACCESS_EXPIRES,
    JWT_REFRESH_EXPIRES: process.env.JWT_REFRESH_EXPIRES,
    NODE_ENV: process.env.NODE_ENV,
    CLIENT_URL: process.env.CLIENT_URL

}

export default config;