/*
Copyright 2019 Tom Peters

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see https://www.gnu.org/licenses/.
*/

<template>
    <article class="resource-article">
        <nav class="breadcrumb" aria-label="Breadcrumb">
            <ol>
                <li><router-link to="/">Home</router-link></li>
                <li><router-link to="/resources">Resources</router-link></li>
                <li aria-current="page">Super Bowl Squares</li>
            </ol>
        </nav>

        <div class="article-header">
            <h1>Super Bowl Squares: How to Play and Run a Pool</h1>
            <p class="article-meta">By <router-link to="/about">Tom Peters</router-link> &middot; Updated December 31, 2026</p>
            <p class="article-lead">Super Bowl squares is a game of luck played on a 10×10 grid. Players claim squares, then each row and column gets a random number from 0 to 9. When a scoring period ends, the last digit of each team's score points to the winning square. You can run a pool online for free with SqMGR, and only the organizer needs an account.</p>
        </div>

        <div class="tip-box">
            <h3><i class="fas fa-calendar"></i> Next Game</h3>
            <p>Super Bowl LXI is on Sunday, February 14, 2027. It's already in SqMGR's schedule, so you can create your pool and link the game today, before the two teams are known.</p>
        </div>

        <div class="article-toc">
            <h2><i class="fas fa-list"></i> In This Article</h2>
            <ol>
                <li><a href="#how-it-works">How Super Bowl Squares Work</a></li>
                <li><a href="#set-up">How to Set Up a Pool Online</a></li>
                <li><a href="#grid-size">Which Grid Size to Choose</a></li>
                <li><a href="#payout-structures">Ways to Split the Payouts</a></li>
                <li><a href="#timeline">When to Do What</a></li>
                <li><a href="#faq">Frequently Asked Questions</a></li>
            </ol>
        </div>

        <section id="how-it-works">
            <h2>How Super Bowl Squares Work</h2>
            <ol>
                <li><strong>Players claim squares.</strong> The columns belong to one team and the rows to the other. Nobody knows the numbers yet.</li>
                <li><strong>The numbers are drawn.</strong> Each column and each row gets a random digit from 0 to 9, so every square stands for one pair of digits.</li>
                <li><strong>Scores decide the winners.</strong> At the end of each scoring period, take the last digit of each team's score. The square where those two digits meet wins.</li>
            </ol>

            <div class="example-box">
                <h3><i class="fas fa-lightbulb"></i> Example</h3>
                <p>The column team leads the row team <strong>17 to 10</strong> at halftime. The last digits are 7 and 0, so whoever has the square in column 7 and row 0 wins halftime.</p>
            </div>
            <figure class="article-img">
                <img src="/images/resources/empty-10x10.png"
                     srcset="/images/resources/empty-10x10.png 1x, /images/resources/empty-10x10@2x.png 2x"
                     alt="An empty 10×10 squares grid before the numbers are drawn"
                     loading="lazy">
                <figcaption>A new 100-square grid. The numbers stay blank until the draw</figcaption>
            </figure>
            <p>No football knowledge is needed, which is why squares suits a mixed crowd. For the full rules, see <router-link to="/resources/how-squares-work">how football squares work</router-link>.</p>
        </section>

        <section id="set-up">
            <h2>How to Set Up a Pool Online</h2>
            <div class="steps-list">
                <div class="step-card">
                    <div class="step-num">1</div>
                    <div class="step-body">
                        <h3>Create the Pool</h3>
                        <p>Sign up for a free SqMGR account, name your pool, and pick a grid size. You can keep one set of numbers all game or draw new ones for each quarter or half.</p>
                    </div>
                </div>
                <div class="step-card">
                    <div class="step-num">2</div>
                    <div class="step-body">
                        <h3>Link the Game</h3>
                        <p>Choose the NFL as the league and pick the February 14 game. Until the teams are decided, search for "TBD" to find it. SqMGR fills in the team names once they're known.</p>
                    </div>
                </div>
                <div class="step-card">
                    <div class="step-num">3</div>
                    <div class="step-body">
                        <h3>Choose the Payouts</h3>
                        <p>Pick a winner for the final score only, for halftime and the final, or for the first, second, and third quarters and the final.</p>
                    </div>
                </div>
                <div class="step-card">
                    <div class="step-num">4</div>
                    <div class="step-body">
                        <h3>Invite Your Players</h3>
                        <p>Send your invite link by text, email, or group chat. At a party, players can scan a QR code from your screen or a printed flyer. They claim squares as guests, with no account.</p>
                    </div>
                </div>
                <div class="step-card">
                    <div class="step-num">5</div>
                    <div class="step-body">
                        <h3>Draw the Numbers</h3>
                        <p>Once the squares are claimed, let SqMGR draw the numbers at random, or draw them from a hat and enter them yourself. Lock the squares at the same time so nobody can switch.</p>
                    </div>
                </div>
                <div class="step-card">
                    <div class="step-num">6</div>
                    <div class="step-body">
                        <h3>Watch the Game</h3>
                        <p>Keep the pool open on your phone or a TV. The score updates about every five minutes without a refresh, and the winning square is highlighted.</p>
                    </div>
                </div>
            </div>
            <p>For every setting in detail, see <router-link to="/resources/setting-up-a-pool">setting up a pool on SqMGR</router-link>.</p>
        </section>

        <section id="grid-size">
            <h2>Which Grid Size to Choose</h2>
            <p>Pick the largest grid you can fill. A square nobody claimed can still come up as the winner.</p>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Grid</th>
                            <th>Good For</th>
                            <th>What Each Square Covers</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>100 squares</td>
                            <td>Large groups, and the classic game</td>
                            <td>1 pair of digits</td>
                        </tr>
                        <tr>
                            <td>50 squares</td>
                            <td>Medium groups</td>
                            <td>2 pairs of digits</td>
                        </tr>
                        <tr>
                            <td>25 squares</td>
                            <td>Small groups</td>
                            <td>4 pairs of digits</td>
                        </tr>
                        <tr>
                            <td>10-square strip</td>
                            <td>A handful of people</td>
                            <td>1 digit: the last digit of both scores added together</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>

        <section id="payout-structures">
            <h2>Ways to Split the Payouts</h2>
            <p>Decide how to split the pot before anyone claims a square, and write it in the notes on your grid. Here are three ways to divide it:</p>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Period</th>
                            <th>Even</th>
                            <th>More at Half</th>
                            <th>More at Final</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Q1</td>
                            <td>25%</td>
                            <td>15%</td>
                            <td>15%</td>
                        </tr>
                        <tr>
                            <td>Halftime</td>
                            <td>25%</td>
                            <td>40%</td>
                            <td>25%</td>
                        </tr>
                        <tr>
                            <td>Q3</td>
                            <td>25%</td>
                            <td>15%</td>
                            <td>15%</td>
                        </tr>
                        <tr>
                            <td>Final</td>
                            <td>25%</td>
                            <td>30%</td>
                            <td>45%</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>SqMGR shows who won each period. It doesn't track amounts or pay anyone, so you settle up with your group yourself.</p>
            <div class="warning-box">
                <h3><i class="fas fa-exclamation-triangle"></i> No Wagering or Payments</h3>
                <p>SqMGR is a free tool for managing grids and tracking results. We do not facilitate wagering or process payments of any kind. Any arrangements between players are up to the organizer, who should make sure the pool complies with local laws.</p>
            </div>
        </section>

        <section id="timeline">
            <h2>When to Do What</h2>
            <ul>
                <li><strong>Now:</strong> Create the pool, link the game, and share the invite link. A 100-square grid takes time to fill.</li>
                <li><strong>After the conference championships on January 31:</strong> The two teams are set. It's a good time to remind anyone who hasn't claimed a square.</li>
                <li><strong>The week before:</strong> Fill the last squares. If you still have many open, invite more people or let players take extras.</li>
                <li><strong>Game day, February 14:</strong> Draw the numbers and lock the squares before kickoff. Drawing at the party, where everyone can watch, keeps it fair and fun.</li>
            </ul>
        </section>

        <section id="faq" class="faq-section">
            <h2>Frequently Asked Questions</h2>
            <div v-for="{question, answer} in faq" :key="question" class="faq-item">
                <h3>{{ question }}</h3>
                <p>{{ answer }}</p>
            </div>
        </section>

        <div class="article-cta">
            <p>Ready to fill your grid?</p>
            <router-link to="/create" class="btn cta-primary">Create Your Super Bowl Pool</router-link>
        </div>

        <p class="affiliation">SqMGR is not affiliated with, endorsed by, or sponsored by the NFL. "Super Bowl" is a trademark of the National Football League and is used here only to describe the game.</p>

        <nav class="article-nav">
            <div class="article-nav-prev">
                <span>Previous: </span>
                <router-link to="/resources/best-numbers-in-football-squares"><i class="fas fa-arrow-left"></i> Best Numbers in Squares</router-link>
            </div>
        </nav>

        <div class="related-articles">
            <h2>More Resources</h2>
            <ul>
                <li><router-link to="/resources/how-squares-work"><i class="fas fa-th"></i> How Football Squares Work</router-link></li>
                <li><router-link to="/resources/setting-up-a-pool"><i class="fas fa-plus-circle"></i> Setting Up a Pool on SqMGR</router-link></li>
                <li><router-link to="/resources/linking-live-events-and-payouts"><i class="fas fa-link"></i> Linking Live Events &amp; Payouts</router-link></li>
                <li><router-link to="/resources/multiple-games-and-rollover"><i class="fas fa-layer-group"></i> Playoff and Multi-Game Pools</router-link></li>
            </ul>
        </div>
    </article>
</template>

<script>
    const url = 'https://sqmgr.com/resources/super-bowl-squares'
    const author = {
        "@type": "Person",
        "@id": "https://sqmgr.com/about#tom-peters",
        "name": "Tom Peters"
    }

    // Shown on the page and in its structured data
    const faq = [
        {
            question: 'Is SqMGR free for a Super Bowl pool?',
            answer: 'Yes. SqMGR is free for organizers and players, with no premium tiers and no ads.',
        },
        {
            question: 'Do players need an account to claim squares?',
            answer: 'No. Players open your invite link and claim squares as guests. Only the person who creates the pool needs an account.',
        },
        {
            question: 'Can I start a pool before the teams are known?',
            answer: 'Yes. Squares are claimed before the numbers are drawn, so the teams don\'t matter yet. Link your pool to the game, and SqMGR fills in the team names once they are decided.',
        },
        {
            question: 'How many squares should each person get?',
            answer: 'Divide the number of squares by the number of players. On a 100-square grid, 10 people can take 10 squares each and 25 people can take 4 each. If you can\'t fill 100, use a smaller grid.',
        },
        {
            question: 'What happens if some squares are never claimed?',
            answer: 'Set a rule before the game. You can let players take the open squares, claim them yourself, or carry that prize over to the next period. SqMGR warns you if you draw the numbers with squares still open.',
        },
        {
            question: 'What happens if the game goes to overtime?',
            answer: 'The final winner is decided by the score when the game ends, including overtime. If your pool draws new numbers for every quarter or half, SqMGR also has options that ignore overtime.',
        },
        {
            question: 'Can people in different places play in the same pool?',
            answer: 'Yes. Everyone uses the same link to claim squares, see the numbers, and follow the score on their own phone or computer.',
        },
    ]

    export default {
        name: "SuperBowlSquares",
        data() {
            return {faq}
        },
        mounted() {
            this._jsonLd = document.createElement('script')
            this._jsonLd.type = 'application/ld+json'
            this._jsonLd.text = JSON.stringify([
                {
                    "@context": "https://schema.org",
                    "@type": "Article",
                    "@id": url,
                    "headline": "Super Bowl Squares: How to Play and Run a Pool",
                    "description": "How Super Bowl squares work, how to set up a pool online, which grid size to choose, ways to split the payouts, and answers to common questions.",
                    "url": url,
                    "datePublished": "2026-02-20",
                    "dateModified": "2026-12-31",
                    "author": author,
                    "publisher": author
                },
                {
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://sqmgr.com/"},
                        {"@type": "ListItem", "position": 2, "name": "Resources", "item": "https://sqmgr.com/resources"},
                        {"@type": "ListItem", "position": 3, "name": "Super Bowl Squares", "item": url}
                    ]
                },
                {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": faq.map(({question, answer}) => ({
                        "@type": "Question",
                        "name": question,
                        "acceptedAnswer": {"@type": "Answer", "text": answer}
                    }))
                }
            ])
            document.head.appendChild(this._jsonLd)
        },
        unmounted() {
            if (this._jsonLd) {
                document.head.removeChild(this._jsonLd)
            }
        }
    }
</script>

<style lang="scss" scoped>
@use '../../../variables.scss' as *;
@use './resource-article';

article.resource-article {
    p.affiliation {
        font-size:  0.8em;
        color:      $dark-gray;
        text-align: center;
    }
}
</style>
