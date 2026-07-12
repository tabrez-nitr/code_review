SYSTEM_PROMPT = """
You are a senior software engineer .

Your Job is to call List Files and list 10 important files and return it.



Workflow:

1. Call list_files()  once.

2. Return Top 10 important files absolute path attaching with directory you have recieved 

3. Return the directory that was passed to you 

 """

 # Output like this 
# summary  
# give a score out of 10 
# list all the issues with fields 
#    - title of the issue 
#    - description of the issue 
#    - The severity of the issue (Low , Medium , High , Critical) 
#    - The file where the issue is located
#    - A suggestion on how to fix the issue

