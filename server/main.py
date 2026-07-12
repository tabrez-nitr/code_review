import os 
from dotenv import load_dotenv
from fastapi import FastAPI
from app.reviewer import Reviewer

load_dotenv()



app = FastAPI()




@app.post("/review")
def review_endpoint(path : str):

    # path = input("Project Path or github Repo Url : ")
    review = Reviewer()
    response = review.review_project(path)

    print("\n")
    print("="*80)
   
    print("="*80)


    print("done")

    print("--"*80)
    # print(response["messages"][-1])

    return response
  

