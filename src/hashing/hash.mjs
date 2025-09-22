import bcrypt from "bcrypt"

export const encrypting = (password)=>{
    const salt = 10
    const saltRounds = bcrypt.genSaltSync(salt)
    const hashed = bcrypt.hashSync(password, saltRounds)
    return hashed
}

export const decrypting = (plain, hashed)=>{
    const pass = bcrypt.compareSync(plain, hashed)
    return pass
}