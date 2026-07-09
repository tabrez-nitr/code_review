from app.agent import agent 
from app.analyzers.project_analyzer import ProjectAnalyzer

def review_project(project_path : str):

    project_analyzer = ProjectAnalyzer(project_path)
    # this class creation requires path 
    project_info = project_analyzer.analyze()
    # this call the obj function and collect the project info 

    response = agent.invoke(
        {
            "messages":[
                {
                    "role" : "user",
                    "content" : f"""
                                 Review the project located at:{project_path}
                                 Before reviewing:
                                 Understand the project structure.
                                 Use the following project info to understand the project structure:
                                 {project_info}
                                 Read only the important files.
                                 Explain why you selected those files.
                                 Then perform the review.
                                  """
                }
            ]
        }
    )

    return response