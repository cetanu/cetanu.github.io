+++
title = "For 12 years, I ignored Kubernetes"
description = "My journey from viewing Kubernetes as overcomplicated hype to understanding its true value in modern infrastructure."
date = 2026-06-30
slug = "i_ignored_kubernetes_for_12_years"
aliases = ["blog/2026-06-30-i_ignored_kubernetes_for_12_years"]
template = "article.html"

[taxonomies]
tags = ["software", "infrastructure", "architecture", "devops", "kubernetes"]

[extra]
go_to_top = true
+++

## My introduction to Kubernetes

Like many people I heard about kubernetes because it was software from Google
that people were hyped about. I understood a little bit about it - it's a
container orchestrator, right?

I also heard about painful experiences that people had with it and I got this
impression that it was way too complicated for what it provided in most cases.

We've all heard the meme "I deployed my blog on kubernetes" as a classic
example of overengineering, and resume driven development when a team sets up
kubernetes for a single application.

While working in the industry, I was happy to let other people deal with this
perceived complexity. I was willing to let them work out all the problems and
figure out how to offer kubernetes to me as an end-user.

## Post-layoff

However, as time went on, it seemed that the entire industry made a decision to
adopt kubernetes, even if the overheads and complexity were of some cost,
because the cost was outweighed by standardisation.

Suddenly, every SRE / platform engineer role seemed to require knowledge of
kubernetes. It was never too clear how much knowledge or skill was required,
and there have been several interviews in which I've expressed that I don't
have any experience operating kubernetes (probably a bad thing to say in an
interview) and yet interviewers did not seem to be able to give me a picture of
how they use kubernetes and what I would need to know in order to sufficiently
operate their clusters/infrastructure.

## Start of the learning journey

So after being laid off in March 2026, it became apparent that learning
kubernetes would be a good idea. Later in May, when my video went viral and an
audience appeared with the desire to learn new things, particularly by being
taught by myself, it made even more sense to learn kubernetes because it would
give me the opportunity to both learn and teach at the same time.

So I embarked on a journey to learn kubernetes with the least amount of
patience possible, pressuring myself to learn it in a week. Over 7
live-streams, approximately 2-3 hours each, I gathered a decent picture of the
kubernetes landscape, a bit of history, and what tools people use to deploy and
manage kubernetes in modern times.

### Day one: the hard way

The very first thing I did was started streaming on Twitch, with the stream
title "Added Kubernetes to my CV, now I have to learn it" and opened a browser,
went to the kubernetes website and started reading docs linearly. After going
through various concepts and basically trying to memorize them and failing, a
few chatters informed me of Kelsey Hightower's guide "Learning Kubernetes The
Hard Way".

I started going through this tutorial, and found that it required at
least 3 machines with 2GB of memory each, and I didn't have that hardware
laying around, and I didn't want to run them on my stream PC. So I signed up to
AWS and started to create EC2 instances manually, and SSHing onto them to set
up hostnames and run OpenSSL commands to do PKI.

At some point the tutorial was telling me to execute blobs of shell scripts and
I became enraged at the suggestion because it's been two decades since the
advent of configuration management, and at least a decade since kubernetes has
been released. So I thought that all this friction had already been smoothed out.

In hindsight, the entire purpose of Kelsey's guide is to expose someone to
these low-level concerns. However, I am personally more in favor of getting
something practical up and running quickly, and dealing with problems as they
arise.

### Bootstrapping with kubeadm

So I started an argument with Gemini about Kelsey's guide, and it graciously
agreed that no sane engineer would set up kubernetes by following that guide in
a professional scenario. It led me to discover `kubeadm` which gave me a way to
bootstrap the cluster nodes in one command.

I used this newly found tool to then set all the infrastructure up with
Cloudformation, running the tool during the init of the EC2 instances via
UserData: the control plane generated a join token and uploaded it to AWS
Parameter Store, and the worker nodes pulled it down to join the cluster. I
successfully got a cluster running and then tried to use Helm to install
"charts" to get a Valheim server pod running.

Using helm got a bit messy, and a bunch of pods were crashing, and to be honest
I had no idea why. I ran into taints, tolerations, and a bunch of concepts I
wasn't familiar with yet. My hypothesis at the time was that the process of
pushing YAML to kube via helm and kubectl was fragile and that it was running
into issues with state becoming corrupted or partially deployed.

Finding myself frustrated, I took a break to think about what my next approach
would be.

### Pivoting to Talos Linux and Pulumi

I had a friend tell me about his setup where he doesn't run any helm
commands against the cluster, but instead uses it to produce kubeconfigs as
build artifacts which are then ingested via GitOps.

I also started to remember a recommendation to use Talos Linux from another
peer so I decided to see what that was about. It sold this idea of an immutable
kubernetes cluster which supposedly would prevent the kind of state corruption
that I thought I was running into.

At this stage I decided to completely pivot, replace the Ubuntu EC2s with Talos
Linux, and switch to Pulumi instead of Cloudformation for the infrastructure
even though it would cost me some time in the learning process.

I quite enjoyed Pulumi; it feels like type-checked infrastructure, which is
cool. I used the golang SDK, so if the infrastructure code was invalid, it
simply wouldn't compile.

After a bunch of troubleshooting and looking at logs of pods, and feeding those
logs into Gemini, I discovered that the fragility I thought I was fighting was
actually a bootstrap ordering issue: Argo CD was trying to manage everything
from the start, including setting up AWS CCM (Cloud Controller Manager), but
Argo and other pods needed AWS CCM to already be running before they could
create resources in AWS properly.

After sorting out that ordering issue, it was pretty smooth sailing. I could
add CRDs and charts to my git repo and Argo would pick them up and provision
pods in seconds. I got the Valheim game server running and logged into it as a
test, and even spun up a cats server.

### Platformatizing it

Once I had a working cluster, I started to think about what this would look
like in a professional setting. You wouldn't want to force every developer to
learn Helm, pods, deployments, stateful sets, and services just to push YAML
into a git repo and get their app running.

I looked into options like KubeVela, Crossplane, and Backstage. The one I liked
most was the Open Application Model (OAM) implemented by KubeVela, which lets
you wrap Kubernetes resources into standardized components (like a web service
or a worker service) so developers only have to provide minimal YAML that
expands into the full Kubernetes config. I even refactored my existing pods
into OAM apps.

Eventually I realised that platformatizing everything becomes quite subjective
and depends heavily on where you work and what your org actually needs, so I
decided to stop there.

## Two paths

Stepping back and reflecting on everything I learned, I think there are really
only two pathways when it comes to running Kubernetes.

### Managed Kubernetes

For 90% of teams, this is a no-brainer. If you're already in the cloud and
don't have unusually restrictive requirements, use a managed service like EKS,
GKE, or AKS, pair it with GitOps (like Argo CD), and call it a day.

It's especially sensible at small scale. You do accept some vendor lock-in
(for example, EKS nudges you into the AWS ecosystem and things like
Bottlerocket), but for most organisations that trade-off is well worth not
having to babysit control planes.

### Run your own cluster

The other 10% is when you have a strong reason to avoid vendor lock-in, a real
need for multi-cloud (especially mixed with bare metal), or you're in the
business of offering a managed Kubernetes service yourself. Amazon can't use
someone else's managed Kubernetes, so of course they have to run their own
clusters.

If you do go down this route and want to skip most of the pain I hit early on,
the cleanest stack I found is:

* **Talos Linux** for an immutable, purpose-built Kubernetes OS
* **Terraform or Pulumi** to provision and bootstrap the cluster
* **Argo CD** to manage workloads via GitOps

Running my own cluster was the path I took, and it satisfied my curiosity - just
like deploying a single Valheim server on Kubernetes was a fun learning
exercise. In hindsight though, rolling your own cluster is overkill for most
real-world scenarios. If I were setting up Kubernetes in a future role on a
cloud provider without strict constraints, I'd just reach for a managed
solution.

## What I still need to learn

Compression is useful, but I'm not pretending 7 streams made me a seasoned
operator. Looking at the gaps between where I am now and being genuinely
proficient with Kubernetes in production, there are four areas I'd need to dig
into next:

1. **The core Kubernetes model:** Right now my understanding of a lot of the
   primitives is surface-level. I've used Pods, Services, and a ConfigMap (which
   I mostly treated as a way to hand a file to a pod), but I'd need to properly
   understand Secrets and secret providers, Namespaces, ServiceAccounts, and the
   real distinctions between Pods, Deployments, StatefulSets, Services,
   Ingresses, and NodePorts. Being able to answer the classic interview
   question *"What actually happens when you run `kubectl apply -f
   deployment.yaml`?"* end-to-end is a good benchmark here.
2. **GitOps, CRDs, and templating:** Going deeper into how CRDs and controllers
   like Argo CD continuously reconcile cluster state. On the packaging side, I'd
   want to read through popular Helm charts to see what standard practices look
   like, and also learn Kustomize (which is built right into `kubectl`).
3. **Operational concerns:** The day-two stuff that matters once real traffic
   hits a cluster - autoscaling worker nodes with tools like Cluster Autoscaler
   or Karpenter, networking with Cilium, and proper logging and observability
   with something like VictoriaMetrics or Prometheus and Grafana.
4. **Writing a custom Operator:** Building my own Operator from scratch to solve
   a real problem, which forces you to actually understand how CRDs and
   reconciliation loops work under the hood (and conveniently also comes up in
   Kubernetes interviews).

At the moment, there isn't much I personally need Kubernetes for, so those
deeper operational pieces are hard to truly internalize outside of a
professional setting.

## Conclusion

That's the compressed version of going from 12 years of ignoring Kubernetes to
having a working, GitOps-managed cluster. If you're a mid-level or senior
engineer who has been putting it off and wants to skip some of the early
suffering, hopefully this gives you a faster starting point - and maybe now you
can add Kubernetes to your CV as well.

If you'd rather watch the video version of this story, you can check it out
below:

{{ youtube(id="V8iT_2YHtns") }}

