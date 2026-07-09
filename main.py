from app.tools import read_file, list_files
from app.reviewer import review_project
import os 
from dotenv import load_dotenv
from fastapi import FastAPI

load_dotenv()




print(read_file.invoke({
    "path" :"app/sample_project/main.py"
}))

print(list_files.invoke({
    "directory" : "app/sample_project"
}))



def main():

    path = input("Enter the path")

    response = review_project(path)

    print("\n")
    print("="*80)
    print(response["messages"])
    print("="*80)


    print("done")

if __name__ == "__main__":
    main()