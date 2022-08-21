//libs
import express from 'express';
import cors from 'cors';
import { config } from 'dotenv';
import helmet from 'helmet';

//initialize config for the routes and middleware stuff
config();

//import modules
import routes from '../routes/index';

//app creation wink!
function createApp(){
    const app = express();

    //Enable parsing middleware for requests
    app.use(express.json());
    app.use(express.urlencoded());

    //adding helmet
    app.use(helmet());

    //Enable CORS
    app.use(cors({ credentials: true}));

    //Routes configuration
    app.use('/auth', routes);
    return app;
}

export default createApp;