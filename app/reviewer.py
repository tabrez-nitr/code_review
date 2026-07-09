from app.agent import agent 

def review_project(project_path : str):

    response = agent.invoke(
        {
            "messages":[
                {
                    "role" : "user",
                    "content" : f"""
                                 Review the project located at:{project_path}
                                 Before reviewing:
                                 Understand the project structure.
                                 Determine the framework.
                                 Read only the important files.
                                 Explain why you selected those files.
                                 Then perform the review.
                                  """
                }
            ]
        }
    )

    return response