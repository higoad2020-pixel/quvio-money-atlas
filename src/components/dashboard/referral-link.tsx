import { Link } from "@tanstack/react-router";
import { ArrowUpRight, UserRound } from "lucide-react";
import { referralLevels, referralLink, referralSponsor, teamLevelParam } from "@/data/demo";
import { CopyButton, Panel } from "./shared";

export function ReferralSponsorCard() {
  return (
    <Panel className="referral-sponsor">
      <span className="referral-sponsor-icon">
        <UserRound size={17} />
      </span>
      <div className="referral-sponsor-text">
        <span>Your sponsor</span>
        <strong>{referralSponsor.name}</strong>
      </div>
      <span className="referral-sponsor-code">{referralSponsor.code}</span>
    </Panel>
  );
}

export function ReferralLinkCard() {
  return (
    <Panel className="referral-link-card">
      <h3>Your Referral Link</h3>
      <div className="referral-link-row">
        <div className="referral-link-field">
          <span className="referral-link-value">{referralLink}</span>
        </div>
        <span className="referral-link-action">
          <CopyButton text={referralLink} label="Copy Link" />
        </span>
      </div>
    </Panel>
  );
}

export function ReferralLevelCards() {
  return (
    <div className="referral-levels">
      {referralLevels.map((item) => (
        <Panel key={item.level} className="referral-level-card">
          <span className="referral-level-name">Level {item.level}</span>
          <strong className="referral-level-rate">{item.rate}</strong>
          <span className="referral-level-source">{item.source}</span>
          <div className="referral-level-fact">
            <span>Members</span>
            <strong>{item.members}</strong>
          </div>
          <div className="referral-level-fact">
            <span>Earned</span>
            <strong>{item.earned.toFixed(2)} USDT</strong>
          </div>
          <Link
            className="referral-level-link"
            to="/referrals"
            search={{ level: teamLevelParam(item.level) }}
          >
            View participants
            <ArrowUpRight size={12} />
          </Link>
        </Panel>
      ))}
    </div>
  );
}
