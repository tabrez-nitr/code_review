from app.agent import agent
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

        return response