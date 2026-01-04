import { connectDB } from './src/db/db.js'
import dotenv from 'dotenv'
import { app } from './app.js'

dotenv.config({ path: './.env' })

connectDB()
    .then(() => {
        app.on("error", (error) => {
            console.log('DB connected but app is not listening !! ERR : ', error);
        });

        app.listen(process.env.PORT, () => {
            console.log(`app is listening on port ${process.env.PORT}`);
        });
    })
    .catch((err) =>
        console.log('MongoDB connection failed !! ERR : ', err)
    );

console.log('mongodb connected in index.js');