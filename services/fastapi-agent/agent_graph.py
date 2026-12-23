# LangGraph design (optional dependency): nodes analyze -> ask -> score -> coach,
# conditional edge: score<60 loops back to coach, else next question. Checkpoint per session.
GRAPH={"nodes":["analyze","ask","score","coach"],"edges":[("analyze","ask"),("ask","score"),("score","coach"),("coach","ask")]}
