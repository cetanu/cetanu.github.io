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

### The human in the middle

The detail that gets missed there is that someone still has to review and
approve the pull-request, even if it's nothing more than a rubber-stamp
(and these processes often lead to rubber-stamping).

In fact, I was curious if there was any evidence out there to support my
experience and it turns out that [DORA's research on change
approvals](https://dora.dev/capabilities/streamlining-change-approval/)
shows that these approval gates just slow things down and turn into
compliance theater.

And if you're thinking "what if we just let them merge without a pr?",
then you're allowing ANY customer to modify ANY other customer's config -
patently insane.

So maybe instead of having to ping someone on slack, or submit a help
ticket, you can instead write the code yourself, and still wait for a
human to look at, merge, then deploy the change for you.

**That feedback loop absolutely sucks. An entire other human should never
be in the MIDDLE of the feedback loop.**

### One tenant blocks everyone

And then, let's say there's something wrong with one customer's config,
and the administrators of that repo are trying to figure out how to fix it
\- you're blocked.

So even if the data itself is multitenant, the deployment of all the
configs isn't, so you get blocked for no good reason.

### The real reason people reach for it

GitOps is the workflow that people reach for when they don't want to make
a database, they don't want to design a service, they don't want to run
extra infra or compute to support their service, so they throw burdens and
processes onto their customers, and frame it like it's a good thing
because it's an improvement over lodging a jira issue and waiting 3 days.

What you've really done, is you've taken a team collaboration workflow and
designated it as a control plane. If I had to guess, based on Conway's
Law, the technical culture is built on handoffs, approvals, and
gatekeeping, instead of trust and autonomy.

Your customers don't need your oversight on every change they make, they
need a contract they can rely on and the freedom to focus on their own
business logic.

### What should be done instead?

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

### Where is GitOps a good thing?

Probably when the people who are changing the configuration are the same
members who have access to review and approve the pull-requests.

If it's your own team's repo, fine. If it's a platform for other teams,
build a service.

