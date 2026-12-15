+++
title = "Where GitOps doesn't work"
description = "GitOps is how teams fake self-service."
date = 2026-12-14
slug = "where_gitops_doesnt_work"
aliases = [""]
template = "article.html"
render = true

[taxonomies]
tags = ["devops", "gitops", "platform engineering", "architecture"]

[extra]
go_to_top = true
+++

GitOps is how teams fake self-service.

It seems self-service because the customer can read some docs (maybe) and
then submit a pull-request, and their change is then deployed.

But self-service requires that you only step in to provide support when
things don't work.

## The human in the middle

Someone still has to review and approve the pull-request, even if it's nothing
more than a rubber-stamp (and these processes often lead to rubber-stamping).
At the start, when you haven't onboarded 300 tenants, this feels fine - that's
the trap I want everyone to avoid, because once you reach the threshold where
it starts to hurt, the prospect of migrating everyone is so painful that it
keeps you and everyone else stuck at a low level of frustration forever.

I was curious if there was any evidence out there to support my negative
experience with GitOps workflows as a customer interface, and it turns out that
[DORA's research on change
approvals](https://dora.dev/capabilities/streamlining-change-approval/) shows
that these centralized approval gates basically slow things down and devolve
into compliance theater.

Some may naively ask "what if we just let them merge without a pr?", then you're
allowing ANY customer to modify ANY other customer's config - patently insane.

Anyway, GitOps as a solution means that instead of having to ping someone on
slack or submit a help ticket, you write the code or config yourself into an
unfamiliar repo, and **still** wait for a human to look at, merge, then deploy
the change for you.

**That feedback loop absolutely sucks.**

## But I get so much "for free"

> "But if I use
pull-requests, they're already authenticated, I have audit logs, diffs, and
rollbacks for free"

Yeah if your platform doesn't already provide auth and logging, you're in a bit
of a pickle and you have to be the one to build that. If you're there, you
might as well build it in such a way that the rest of the company can use it.

Congratulations, you're now the authentication & observability team. Someone has to do it.

Without that, the process still sucks. To get a change through, someone has to
take time out of their day to tick a checkbox on some changes they know nothing
about. Just an endless penal treadwheel, until the engineers spirit is broken
down, begging to be laid off.

## One tenant blocks everyone

> "Just use CODEOWNERS + OPA + auto-merge"

Sure, and then let's say there's something wrong with one customer's config and
it blocks the entire pipeline. Now you can't change your config. That's the
exact moment when an incident starts that requires you to change that config.

> "But what about each customer having their own repo, and we slap on argo and
..."

No, no - you're so right - over 9000 individually managed CODEOWNERS files,
with a policy engine that runs in CI, a merge queue, hundreds of webhooks, and
independent reconciliation loops for each repo, and turning any schema
migrations into a kind of torture that the CIA couldn't even come up with -
that's way less complicated than a service with a database. Why did I not think
of this?

## The real reason people reach for it

GitOps is the workflow that people reach for when they don't want to make
a database, they don't want to design a service, they don't want to run
extra infra or compute to support their service, so they throw burdens and
processes onto their customers, and frame it like it's a good thing
because it's an improvement over lodging a jira issue and waiting 3 days.

<sup>I don't think this is actually why people do it, I'm sure they have good
intentions all the way through...</sup>

What you've actually done, is you've taken a team collaboration workflow and
designated it as a control plane. If we refer to Conway's Law, we might guess
that the rest of the technical culture is built on handoffs, approvals, and
gatekeeping, instead of trust and autonomy.

Your customers don't need your oversight on every change they make, they
need a contract they can rely on and the freedom to focus on their own
business logic.

## What should be done instead?

Build a service. This doesn't have to spiral into an argument about
microservices, we're just acknowledging the reality that your requirements
demand a service be built. Make it a single node with an sqlite database
if you have to. Give your customers an API to hit (hopefully one that
follows an agreed standard across your org, but that's a rant for another
day). 

Think about multitenanting at the start, don't let one tenant mess up
everyone else. Let machines validate their config. Let customers
progressively deploy and instantly rollback. Think about the abstraction
that your public API needs to provide.

## Where is GitOps a good thing?

When the people who are changing the configuration are the same
members who have access to review and approve the pull-requests.

If it's your own team's repo, fine. If it's a platform for other teams,
build a service.
