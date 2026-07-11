from app.agent import agent , sub_agent
from app.analyzers.project_analyzer import ProjectAnalyzer
from app.services.github_service import GitHubService
import json


class Reviewer:

    def review_project(self, project: str):


        # check for local and github repo 
        if project.startswith("http"):
            github_repo = GitHubService()
            project_path = github_repo.clone(project)
        else :
            project_path = project
        

        analyzer = ProjectAnalyzer(project_path) # pass the temp directory to the analyzer 

        project_info = analyzer.analyze()


        response = agent.invoke(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": f"""
                        Review this project.
                        Project Metadata : 
                        {project_info}
                        Review the project using this information.
                        Use the available tools for additional information.
                        """
                    }
                ]
            }
        )
        review = response["messages"][-1].text()

        sub_agent_response = sub_agent.invoke(
            {
                "messages" :[
                    {
                        "role" : "user",
                        "content" : review
                    }
                ]
            }
        )

        print(sub_agent_response.keys())
        print(type(sub_agent_response))
        print(sub_agent_response)

        return sub_agent_response["structured_response"]
        