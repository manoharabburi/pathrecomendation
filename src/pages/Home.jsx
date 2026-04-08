import { Link } from "react-router-dom";

function Home() {
  const features = [
    {
      icon: "🎯",
      title: "Personalized Learning",
      description: "AI-powered paths tailored to your unique goals and learning style"
    },
    {
      icon: "📊",
      title: "Progress Analytics",
      description: "Detailed insights into your learning journey and achievements"
    },
    {
      icon: "🤖",
      title: "AI Content Generation",
      description: "Dynamic content creation based on your current skill level"
    },
    {
      icon: "🏆",
      title: "Gamified Experience",
      description: "Earn XP, maintain streaks, and compete on leaderboards"
    }
  ];

  const stats = [
    { number: "10K+", label: "Active Learners" },
    { number: "500+", label: "Learning Modules" },
    { number: "95%", label: "Success Rate" },
    { number: "24/7", label: "AI Support" }
  ];

  return (
    <div className="space-y-24">
      {/* Hero Section */}
      <section className="grid-pro-2 items-center gap-16 py-16">
        <div className="space-y-8 fade-in">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-body-small font-semibold">
            ✨ Next-Generation Learning Platform
          </div>
          
          <h1 className="text-heading-1">
            Master <span className="text-gradient-primary">Any Skill</span>
            <br />
            <span className="text-gradient-secondary">Intelligently</span>
          </h1>
          
          <p className="text-body-large max-w-2xl">
            Experience the future of education with our AI-powered adaptive learning platform. 
            Personalized paths, real-time analytics, and intelligent content generation.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/register" className="btn-primary">
              Start Learning Today
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link to="/login" className="btn-outline">
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="grid-pro-4 gap-8 pt-8">
            {stats.map((stat, index) => (
              <div key={stat.label} className="text-center slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="text-heading-3 text-gradient-accent">{stat.number}</div>
                <div className="text-body-small text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Visual */}
        <div className="relative">
          <div className="pro-card-elevated p-8 bg-gradient-to-br from-blue-50 to-teal-50">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="text-heading-4">Learning Dashboard</div>
                <div className="icon-container-primary">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-body-small mb-2">
                    <span>Progress</span>
                    <span className="font-semibold">78%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: '78%' }}></div>
                  </div>
                </div>
                
                <div className="grid-pro-2 gap-4">
                  <div className="pro-card p-4 text-center">
                    <div className="text-heading-4 text-gradient-secondary">1,250</div>
                    <div className="text-caption">XP Points</div>
                  </div>
                  <div className="pro-card p-4 text-center">
                    <div className="text-heading-4 text-gradient-accent">15</div>
                    <div className="text-caption">Day Streak</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="text-center space-y-16">
        <div className="space-y-4">
          <h2 className="text-heading-2 text-gradient-primary">
            Why Choose EduFlow?
          </h2>
          <p className="text-body-large max-w-3xl mx-auto">
            Our platform combines cutting-edge AI technology with proven educational methodologies 
            to deliver an unparalleled learning experience.
          </p>
        </div>

        <div className="grid-pro-2 gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="pro-card-elevated p-8 text-left fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="text-4xl mb-6">{feature.icon}</div>
              <h3 className="text-heading-3 mb-4">{feature.title}</h3>
              <p className="text-body">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="pro-card-elevated p-16 text-center bg-gradient-to-br from-blue-600 to-teal-600 text-white">
        <div className="space-y-8 max-w-4xl mx-auto">
          <h2 className="text-heading-2">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-body-large opacity-90">
            Join thousands of learners who have already discovered the power of adaptive AI education.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="btn-secondary bg-white text-blue-600 hover:bg-gray-50"
            >
              Start Your Journey
            </Link>
            <Link
              to="/login"
              className="btn-outline border-white text-white hover:bg-white hover:text-blue-600"
            >
              I Have an Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;


