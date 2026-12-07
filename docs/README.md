# Shared Documentation

This folder holds the rules, plans, templates, and records that keep the learning repository consistent. It is not a lesson folder.

| Area | Page | Purpose |
|---|---|---|
| Navigation | [Repository map](./overview/repository-map.md) | What exists and where a new item belongs |
| Method | [Learning method](./overview/learning-method.md) | Guided Mode, the lesson sequence, definition of understanding |
| Conventions | [C# guidelines](./overview/csharp-guidelines.md) | Toolchain, language rules, test framework |
| Authoring | [Authoring toolkit](./overview/authoring-toolkit.md) | Which tool fits each lesson, diagram rules, validation |
| Curriculum | [Roadmap](./roadmap/roadmap.md) | All 12 learning areas and their subtopics |
| Templates | [Templates](./templates/README.md) | Reusable starting points for lessons and records |
| Terms | [Glossary](./glossary/glossary.md) | Short definitions with links to lessons and references |
| Tracking | [Progress](./progress/progress.md) | What is complete and what remains |
| Records | [Sessions](./sessions/README.md) | Dated notes from real teaching sessions |
| Decisions | [Design decisions](./design-decisions/README.md) | ADRs about the repository itself |
| Snapshot | [Folder tree](./overview/folder-tree.txt) | Generated view of the current structure |

## Rules for this folder

- Documentation follows the lesson; do not write a record for a session that has not happened.
- Update `progress.md` only after a topic is studied, implemented where applicable, and reviewed.
- Put local lab design choices in that lab's `design-decisions/` folder; put repository-wide decisions here.
- Keep pages short and practical. A page should help a real decision, not fill a folder.
