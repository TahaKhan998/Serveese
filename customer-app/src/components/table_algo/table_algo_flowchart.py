from graphviz import Digraph

# Create a new directed graph
dot = Digraph(comment='Smart Waiter Assignment Algorithm')

dot.node('B', 'Calculate Assigned Tables Workload for Each Waiter', shape='rect')
dot.node('C', 'Identify Waiter with Minimum Workload', shape='rect')
dot.node('D', 'Assign Table to the Selected Waiter', shape='rect')

dot.edge('B', 'C')
dot.edge('C', 'D')


# Render the graph to a file (e.g., PNG or PDF)
dot.render('waiter_assignment_flowchart_template', format='png', cleanup=True)
dot.view('waiter_assignment_flowchart_template')
