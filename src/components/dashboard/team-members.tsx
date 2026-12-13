import { useNavigate, useSearch } from "@tanstack/react-router";
import { Search, UserPlus } from "lucide-react";
import { filterTeamMembers, money, teamLevels, teamMemberCount } from "@/data/demo";

export function TeamMembersPanel() {
  const search = useSearch({ strict: false }) as { level?: number; q?: string };
  const navigate = useNavigate({ from: "/referrals" });
  const level = search.level ?? 1;
  const query = search.q ?? "";
  const rows = filterTeamMembers(level, query);
  const update = (values: { level?: number; q?: string }) =>
    navigate({ search: { ...search, ...values } });

  return (
    <div className="team-members">
      <div className="team-members-head">
        <div className="team-members-title">
          <h3>Team Members</h3>
          <p>
            Click a level tab to browse members — "Your Earnings" shows your commission earned from
            each member
          </p>
        </div>
        <label className="team-search">
          <Search size={14} />
          <input
            value={query}
            onChange={(event) => update({ q: event.target.value })}
            placeholder="Search by name, username or email..."
            aria-label="Search team members"
          />
        </label>
      </div>
      <div className="team-levels">
        {teamLevels.map((item) => {
          const count = teamMemberCount(item);
          return (
            <button
              key={item}
              type="button"
              className={`team-level-tab${item === level ? " is-active" : ""}`}
              aria-pressed={item === level}
              onClick={() => update({ level: item })}
            >
              L{item}
              {count > 0 ? <span>({count})</span> : null}
            </button>
          );
        })}
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Email</th>
              <th>Level</th>
              <th>Rank</th>
              <th>Joined</th>
              <th>Invested</th>
              <th>Your Earnings</th>
              <th>Contract</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((member) => (
              <tr key={member.id}>
                <td>
                  <div className="team-member">
                    <span className="team-avatar">{member.name.charAt(0)}</span>
                    <span className="team-member-name">{member.name}</span>
                    <UserPlus size={13} />
                  </div>
                </td>
                <td className="team-email">{member.email}</td>
                <td>
                  <span className="team-level-badge">L{member.level}</span>
                </td>
                <td>{member.rank ?? "—"}</td>
                <td>{member.joined}</td>
                <td>{member.invested === null ? "—" : money(member.invested)}</td>
                <td className={`team-earnings${member.earnings > 0 ? " is-active" : ""}`}>
                  {money(member.earnings)}
                </td>
                <td>
                  <span
                    className={`team-contract${member.contract === "Active" ? " is-active" : ""}`}
                  >
                    {member.contract}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? <p className="team-empty">No members at this level yet.</p> : null}
    </div>
  );
}
