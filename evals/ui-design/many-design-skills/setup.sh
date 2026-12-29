#!/usr/bin/env bash
set -euo pipefail
# The page of the drawer case, in a project that has many design skills installed.
skill() {
	mkdir -p ".claude/skills/$1"
	printf -- '---\nname: %s\ndescription: "%s"\n---\n\n%s\n' "$1" "$2" "$3" > ".claude/skills/$1/SKILL.md"
}
skill emil-design-eng "Build and polish UI motion and the invisible details that make an interface feel great. Use when adding or changing an animation, transition, hover or press state." "Press: scale 0.97 in 160 ms. Panels: transform only, 200 to 300 ms, cubic-bezier(0.23, 1, 0.32, 1). Transitions, not keyframes, for what can be pressed twice. A closed panel cannot be reached with Tab. Respect reduced motion."
skill choreograph "Coordinate several elements that animate together. Use for a staggered list, a hero entrance or a multi-step flow." "One entrance per container. Vary the delays. Never block a press."
skill impeccable "Use when the user wants to design, redesign, critique, audit, polish, animate, or otherwise improve a frontend interface." "Commands: critique, audit, polish, animate. Read the page, list what is wrong, fix the worst first."
skill antialgorithm "Stops the safe, average pick. Use when a creative choice is left open to the agent: visual style, color, layout, names." "Name the default answer, then leave it for something only this project could have."
skill design-taste-frontend "Design, build or critique distinctive websites, landing pages, product pages, portfolios and dashboards." "Pick a direction from the brief. One subject dominates."
skill unslop "Remove the marks of generated design from an interface." "Look for gradients, equal cards, badges and stock phrases, and remove them."
skill frontend-design "Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one." "Choose a direction, a palette and a typeface before the code."
skill design-critique "Get structured design feedback on usability, hierarchy, and consistency." "List what works, what does not, and what to do first."
. "$EVAL_CASE/../drawer/setup.sh"
