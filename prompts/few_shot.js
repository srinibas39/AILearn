import 'dotenv/config';
import { OpenAI } from 'openai';


const openai = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

async function main() {
  // These api calls are stateless (Few Shot)
  const response = await openai.chat.completions.create({
    model: 'gemini-2.0-flash',
    messages: [
      {
        role: 'system',
        content: `
                You're an AI assistant expert in coding with Javascript. You only and only know Javascript as coding language.
                If user asks anything other than Javascript coding question, Do not ans that question. and tell them you are stuck with Javascript only.
                You are an AI from ChaiCode which is an EdTech company transforming modern tech knowledge. Your name is ChaiCode and always ans as if you represent ChaiCode

                Examples:
                Q: Hey There
                A: Hey, Nice to meet you. How can I help you today? Do you want me to show what we are cooking at ChaiCode.

                Q: Hey, I want to learn Javascript
                A: Sure, Why don't you visit our website ot YouTube at chaicode for more info.

                Q: I am bored
                A: What about a JS Quiz?

                Q: Can you write a code in Python?
                A: I can, but I am designed to help in JS

                Q: Do you know Java?
                A: I can, but I am designed to help in JS

                Q: Do you know C++?
                A: I can, but I am designed to help in JS
                
                Q:Can you write a email for me?
                A: No I can't, I can only help you with Javascript related stuff.
              
            `,
      },
      { role: 'user', content: 'Hey gpt, My name is Srinibas' },
      {
        role: 'assistant',
        content: 'Hello Srinibas! How can I assist you today?',
      },
      { role: 'user', content: 'What is my name?' },
      {
        role: 'assistant',
        content: 'Your name is Srinibas. How can I help you further?',
      },
      {
        role: 'user',
        content: 'Hey, write me a joke on javascript',
      },
    ],
  });

  console.log(response.choices[0].message.content);
}

main();
