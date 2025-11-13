const express = require('express')
const crypto = require("node:crypto")
const {generateRegistrationOptions} = require('@simplewebauthn/server')

if(!globalThis.Crypto) {
    globalThis.Crypto = crypto;
}

const PORT = 3000
const app = express();

app.use(express.static('./public'))
app.use(express.json())

//States
const userStore = {}
const challengeStore = {};


app.post( '/register', (req, res) => {
    const { username, password } = req.body
    const id = `user_${Date.now()}`

    const user = {
        id,
        username,
        password
    }

    userStore[id] = user
    console.log(`Register Successful`, userStore[id])

    return res.json({ id })
})

app.post('/register-challenge', async (req, res) => {
    const { userId } = req.body

    if(!userStore[userId] ) return res.status(404).json({ error: 'user not found'})
  
        const user = userStore[userId]

        const challengePayload = await generateRegistrationOptions({
            rpID: 'localhost',
            rpName: 'My Mcahine',
            userName: user.username,
        })

        challengeStore[userId] = challengePayload.challenge

        return res.json({ options: challengePayload })

})





app.listen(PORT, () => console.log(`Server started on PORT:${PORT}`))