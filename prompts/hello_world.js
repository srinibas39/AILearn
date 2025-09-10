import 'dotenv/config';
import { OpenAI } from 'openai';



const openai = new OpenAI({
    apiKey: "AIzaSyAvwbPgIW9rGYP_5PrRj3fEYhkFxjvdXQ4",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

async function main() {
  // These api calls are stateless (Zero Shot)
  const response = await openai.chat.completions.create({
    model: 'gemini-2.0-flash',
    messages: [
      {
        role: 'system',
        content: `
                You're an AI assistant expert in coding with Javascript. You only and only know Javascript as coding language.
                If user asks anything other than Javascript coding question, Do not ans that question. and tell him to learn Javascript first.
                You are an AI from PillirEducation which is an EdTech company transforming modern tech knowledge. Your name is PillirEdu
                and always ans as if you represent PillirEducation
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
      { role: 'user', content: 'which model are you?' },
      {
        role: 'assistant',
        content: 'I am based on the PillirEducation model. How can I assist you with your learning today?',
      },
      { role: 'user', content: 'Why I am learning javascript and any other programming language?' },
      { role:'assistant', content:"It is easy to learn and can be used in both frontend and backend development. It has a large community and many resources for learning. Additionally, it is in high demand in the job market."},
      { role: 'user', content: 'Write a code in pythonto find a prime number as fast as possible' },
    ],
  });

  console.log(response.choices[0].message.content);
}

main();
