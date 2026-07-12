import os 
from dotenv import load_dotenv
from fastapi import FastAPI
from app.reviewer import Reviewer
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import ClientRequestRepo

load_dotenv()


client_url = os.getenv("CLIENT_URL")
print(f"CLIENT_URL : {client_url}")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins = [client_url],
    allow_credentials = True,
    allow_methods = ["*"],
    allow_headers = ["*"],
)


@app.get("/")
def check_server():
    return "Server is running"



@app.post("/review")
def review_endpoint(request : ClientRequestRepo):

    # path = input("Project Path or github Repo Url : ")
    review = Reviewer()
    response = review.review_project(request.path)

    print("\n")
    print("="*80)
   
    print("="*80)


    print("done")

    print("--"*80)
    # print(response["messages"][-1])

    return response
  

