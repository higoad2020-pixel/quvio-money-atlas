import { useNavigate, useSearch } from "@tanstack/react-router";
import { Search, UserPlus } from "lucide-react";
import {
  filterTeamMembers,
  money,
  teamLevelParam,
  teamLevels,
  teamMemberCount,
  type TeamLevel,
  type TeamLevelParam,
} from "@/data/demo";

export function TeamMembersPanel() {
  const search = useSearch({ strict: false }) as { level?: TeamLevelParam; q?: string };
  const navigate = useNavigate({ from: "/referrals" });
  const level: TeamLevel =
    search.level === undefined || search.level === "all" ? "all" : Number(search.level.slice(1));
  const query = search.q ?? "";
  const rows = filterTeamMembers(level, query);
  const update = (values: { level?: TeamLevelParam; q?: string }) =>
    navigate({ search: { ...search, ...values } });
  const allCount = teamMemberCount("all");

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
        <button
          type="button"
          className={`team-level-tab${level === "all" ? " is-active" : ""}`}
          aria-pressed={level === "all"}
          onClick={() => update({ level: "all" })}
        >
          All
          {allCount > 0 ? <span>({allCount})</span> : null}
        </button>
        {teamLevels.map((item) => {
          const count = teamMemberCount(item);
          return (
            <button
              key={item}
              type="button"
              className={`team-level-tab${level === item ? " is-active" : ""}`}
              aria-pressed={level === item}
              onClick={() => update({ level: teamLevelParam(item) })}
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
                <td className="team-member-cell">
                  <div className="team-member">
                    <span className="team-avatar">{member.name.charAt(0)}</span>
                    <span className="team-member-name">{member.name}</span>
                    <UserPlus size={13} />
                  </div>
                </td>
                <td className="team-email" data-label="Email">
                  {member.email}
                </td>
                <td data-label="Level">
                  <span className="team-level-badge">L{member.level}</span>
                </td>
                <td data-label="Rank">{member.rank ?? "—"}</td>
                <td data-label="Joined">{member.joined}</td>
                <td data-label="Invested">
                  {member.invested === null ? "—" : money(member.invested)}
                </td>
                <td
                  className={`team-earnings${member.earnings > 0 ? " is-active" : ""}`}
                  data-label="Your Earnings"
                >
                  {money(member.earnings)}
                </td>
                <td data-label="Contract">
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
