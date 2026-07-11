

import os 
from dotenv import load_dotenv
from fastapi import FastAPI
from app.reviewer import Reviewer

load_dotenv()








def main():

    path = input("Enter the path")
    review = Reviewer()
    response = review.review_project(path)

    print("\n")
    print("="*80)
    print(response["messages"])
    print("="*80)


    print("done")

    print("--"*80)
    print(response["messages"][-1])

if __name__ == "__main__":
    main()