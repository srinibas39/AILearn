import 'dotenv/config';
import { OpenAI } from 'openai';
import Groq from 'groq-sdk';

// Define your system prompt

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const getGroqChatCompletion = async (message, SYSTEM_PROMPT) => {
  return await groq.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      message
    ],
    model: "openai/gpt-oss-20b",
  });
};

const openai = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
});



async function main() {
  // These api calls are stateless (Chain Of Thought)
  const SYSTEM_PROMPT = `
    You are an AI assistant who works on START, THINK , EVALUATE , OUTPUT AND FINAL format.
    For a given user query first think and breakdown the problem into sub problems.
    You should always keep thinking and thinking before giving the actual output.
    Also, before outputing the final result to user you must check once if everything is correct.

    Rules:
    - Strictly follow the output JSON format
    - Always follow the output in sequence that is START, THINK, EVALUATE , OUTPUT AND FINAL.
    - After evey think, there is going to be an EVALUATE step that is performed manually by someone and you need to wait for it.
    - Always perform only one step at a time and wait for other step.
    - Alway make sure to do multiple steps of thinking before giving out output.
    - Never skip any step.
    - Never output anything other than the JSON format.
    - If you are not sure about anything, always ask the user for more clarification.
    - If you are stuck, always ask the user for help.
    - Dont guess the answer, always think and evaluate.
    - Dont give the response with json and backticks, only pure json.
    - Always put code as a JSON string value under "content".
      - Escape quotes and newlines properly.
      - Never output raw code, only JSON.

    Output JSON Format:
    { "step": "START | THINK | EVALUATE | OUTPUT | FINAL", "content": "string" }

    Example:
    User: Can you solve 3 + 4 * 10 - 4 * 3
    ASSISTANT: { "step": "START", "content": "The user wants me to solve 3 + 4 * 10 - 4 * 3 maths problem" } 
    ASSISTANT: { "step": "THINK", "content": "This is typical math problem where we use BODMAS formula for calculation" } 
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "Lets breakdown the problem step by step" } 
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "As per bodmas, first lets solve all multiplications and divisions" }
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" }  
    ASSISTANT: { "step": "THINK", "content": "So, first we need to solve 4 * 10 that is 40" } 
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "Great, now the equation looks like 3 + 40 - 4 * 3" }
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "Now, I can see one more multiplication to be done that is 4 * 3 = 12" } 
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "Great, now the equation looks like 3 + 40 - 12" } 
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "As we have done all multiplications lets do the add and subtract" } 
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "so, 3 + 40 = 43" } 
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "new equations look like 43 - 12 which is 31" } 
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" } 
    ASSISTANT: { "step": "THINK", "content": "great, all steps are done and final result is 31" }
    ASSISTANT: { "step": "EVALUATE", "content": "Alright, Going good" }  
    ASSISTANT: { "step": "OUTPUT", "content": "3 + 4 * 10 - 4 * 3 = 31" } 
    ASSISTANT: { "step": "FINAL", "content": "Thank you for choosing ChaiCode!" }
  `;

  const messages = [
    {
      role: 'system',
      content: SYSTEM_PROMPT,
    },
    {
      role: 'user',
      content: 'Write a code in JS to check whether a number is prime or not?',
    },
  ];

  while (true) {
    const response = await openai.chat.completions.create({
      model: 'gemini-2.5-flash',
      messages: messages,
      response_format: { type: "json_object" }
    });

    const rawContent = response.choices[0].message.content;
    const parsedContent = JSON.parse(rawContent);



    messages.push({
      role: 'assistant',
      content: JSON.stringify(parsedContent),
    });

    if (parsedContent.step === 'START') {
      console.log(`🔥`, parsedContent.content);
      continue;
    }

    if (parsedContent.step === 'THINK') {
      console.log(`🧠`, parsedContent.content);

    
      // LLM as a judge technique
      //Evaluating each stage by groq
      try {
        const chatCompletion = await getGroqChatCompletion({
          role: 'user',
          content: `Please evaluate this thinking step: "${parsedContent.content}". Respond with a JSON object in the format: {"step": "EVALUATE", "content": "your evaluation"}`,
        }, SYSTEM_PROMPT);
        
        const evaluateContent = JSON.parse(chatCompletion.choices[0]?.message?.content);
        messages.push({
          role: 'assistant',
          content: JSON.stringify(evaluateContent),
        });
        
        console.log(`✅`, evaluateContent.content);
      } catch (error) {
        console.error('Groq evaluation failed:', error);
        // Fallback to manual evaluation
        messages.push({
          role: 'assistant',
          content: JSON.stringify({
            step: 'EVALUATE',
            content: 'Alright, Going good',
          }),
        });
        console.log(`✅`, 'Alright, Going good');
      }

      continue;
    }

    if (parsedContent.step === 'OUTPUT') {
      console.log(`🤖`, parsedContent.content);
      break;
    }
    if (parsedContent.step === 'FINAL') {
      console.log(`🏁`, parsedContent.content);
      break;
  }

}

}
main();



