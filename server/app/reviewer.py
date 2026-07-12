from app.agent import list_files_agent,read_files_agent,sub_agent
from app.analyzers.project_analyzer import ProjectAnalyzer
from app.services.github_service import GitHubService
import json
import shutil # this package helps to delete temp file 



class Reviewer:

    def review_project(self, project: str):

        
        project_path = None # intialization 
        is_temp_repo = False # flag to check if the repo is temp or not 
        # we don't want to delete our own repo 

        # check for local and github repo 
        if project.startswith("http"):
            github_repo = GitHubService()
            project_path = github_repo.clone(project)
            is_temp_repo = True
        else :
            project_path = project
        
        try:
            analyzer = ProjectAnalyzer(project_path) # pass the temp directory to the analyzer 

            project_info = analyzer.analyze()


            response = list_files_agent.invoke(
             {
                "messages": [
                    {
                        "role": "user",
                        "content": f"""
                        Project Metadata : 
                        {project_info}
                        """
                          }
                      ]
                   }
                 )
            review = response["messages"][-1].text()

            read_files_agent_response = read_files_agent.invoke(
            {
                "messages" :[
                    {
                        "role" : "user",
                        "content" : f"""
                        Review the files listed below : 
                        {review}
                        """
                                   }
                             ]
                        }
                 )

            review = read_files_agent_response["messages"][-1].text()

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
        
        finally : 
            if is_temp_repo:
                shutil.rmtree(project_path)
        