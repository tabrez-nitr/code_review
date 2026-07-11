from app.agent import agent , sub_agent
from app.analyzers.project_analyzer import ProjectAnalyzer


class Reviewer:

    def review_project(self, project_path: str):

        analyzer = ProjectAnalyzer(project_path)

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

        return sub_agent_response