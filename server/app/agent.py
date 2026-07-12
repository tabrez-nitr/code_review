import os 

from dotenv import load_dotenv

load_dotenv()

from langchain.agents import create_agent
from langchain.chat_models import init_chat_model

from app.prompts import SYSTEM_PROMPT
from app.tools import read_multiple_files , list_files
from app.schemas import CodeReview 


model = init_chat_model(
    "google_genai:gemini-3.1-flash-lite",
    api_key=os.getenv("GOOGLE_API_KEY")
)




sub_agent_prompt = """
You are a code review formatter.

Convert the following code review into the provided CodeReview schema.

Do not invent issues.

Do not modify the review.

Only structure the information.
"""

sub_agent = create_agent(
    model=model,
    tools=[],
    system_prompt = sub_agent_prompt,
    response_format = CodeReview
    
)

list_files_agent = create_agent(
    model = model,
    tools=[
        list_files
    ],
    system_prompt = SYSTEM_PROMPT,
)


read_files_agent_prompt = """ 
 You Are A senior Devloper 

 Your Job is to review the given files 

 You can call the tool to read multiple files at once 

  Output like this 
summary  
 give a score out of 10 
 list all the issues with fields 
    - title of the issue 
   - description of the issue 
   - The severity of the issue (Low , Medium , High , Critical) 
    - The file where the issue is located
    - A suggestion on how to fix the issue
"""
read_files_agent = create_agent(
    model = model,
    tools = [
        read_multiple_files
    ]
)


