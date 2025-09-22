import nodemailer from "nodemailer"
import dotenv from "dotenv"
dotenv.config()
const transpoter = nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:process.env.EMAIL,
        pass:process.env.EMAIL_PASS
    }
})

export const MAIL = async (toMail, user)=>{
    const mailOptions={
        from:process.env.EMAIL,
        to:toMail,
        subject:"Greetings from the NUDRA",
        text:`Hey, ${user}!
        Thank you for signing up :)
        This is a step into a brand new fashion, our product always aspired to acquire satiable outcomes, 
        stay tuned in because your life is about to change`
    }
    await transpoter.sendMail(mailOptions)
}