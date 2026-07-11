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

sub_model = init_chat_model(
   "google_genai:gemini-3.1-flash-lite",
    api_key=os.getenv("GOOGLE_API_KEY")
)

sub_agent = create_agent(
    model=sub_model,
    tools=[],
    system_prompt = "You Are An AI which returns strutured data in JSON format",
    response_format = CodeReview
    
)

agent = create_agent(
    model = model,
    tools=[
        read_multiple_files,
        list_files
    ],
    system_prompt = SYSTEM_PROMPT,
)