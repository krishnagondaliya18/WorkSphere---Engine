/** Undirected connection graph. Nodes are lower-cased emails. */
export type Edge = [string, string];
export type Graph = Map<string, Set<string>>;

export function buildGraph(edges: Edge[]): Graph {
  const g: Graph = new Map();
  const add = (a: string, b: string) => (g.get(a) ?? g.set(a, new Set()).get(a)!).add(b);
  edges.forEach(([a, b]) => {
    if (a !== b) { add(a, b); add(b, a); }
  });
  return g;
}

/** Breadth-first search: shortest path from `from` to every node within `maxDepth`. */
export function bfs(g: Graph, from: string, maxDepth = 3): Map<string, string[]> {
  const paths = new Map<string, string[]>([[from, [from]]]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    const path = paths.get(node)!;
    if (path.length > maxDepth) continue;
    g.get(node)?.forEach((next) => {
      if (!paths.has(next)) {
        paths.set(next, [...path, next]);
        queue.push(next);
      }
    });
  }
  return paths;
}

export function mutuals(g: Graph, a: string, b: string): string[] {
  const other = g.get(b);
  return other ? [...(g.get(a) ?? [])].filter((n) => other.has(n)) : [];
}

export interface RankablePerson { email: string; skills: string[]; company: string }

/** "People you may know": rank non-connections by mutual friends, shared skills and same company/college. */
export function suggest<T extends RankablePerson>(g: Graph, me: RankablePerson, people: T[]) {
  const mine = g.get(me.email) ?? new Set<string>();
  const skills = new Set(me.skills.map((s) => s.toLowerCase()));
  return people
    .filter((p) => p.email !== me.email && !mine.has(p.email))
    .map((person) => {
      const mutual = mutuals(g, me.email, person.email).length;
      const shared = person.skills.filter((s) => skills.has(s.toLowerCase())).length;
      const same = me.company && person.company.toLowerCase() === me.company.toLowerCase() ? 1 : 0;
      return { person, mutual, shared, score: mutual * 3 + same * 2 + shared };
    })
    .sort((a, b) => b.score - a.score);
}
