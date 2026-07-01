import asyncio
import uuid
import re
from datetime import datetime, timedelta
from sqlalchemy.future import select
from sqlalchemy import func, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.profile import Profile
from app.models.question import Question
from app.models.answer import Answer
from app.models.comment import Comment
from app.models.vote import Vote
from app.models.tag import Tag, question_tags
from app.models.bookmark import Bookmark
from app.models.community import Community
from app.models.knowledge_article import KnowledgeArticle
from app.models.resource import Resource
from app.core.security import get_password_hash

def slugify(title: str) -> str:
    slug = title.strip().lower()
    slug = re.sub(r'[^a-z0-9\s-]', '', slug)
    slug = re.sub(r'[\s-]+', '-', slug)
    return slug.strip('-')

async def get_unique_slug(db: AsyncSession, title: str) -> str:
    base_slug = slugify(title)
    if not base_slug:
        base_slug = "question"
    slug = base_slug
    counter = 1
    while True:
        res = await db.execute(select(Question).where(Question.slug == slug))
        if not res.scalars().first():
            return slug
        slug = f"{base_slug}-{counter}"
        counter += 1

async def seed_communities(db: AsyncSession):
    existing_count = await db.execute(select(func.count(Community.id)))
    if existing_count.scalar() > 0:
        print("[SEED] Communities already exist. Skipping seed.")
        return

    print("[SEED] Seeding communities...")

    communities_data = [
        {
            "name": "Quantum Computing",
            "slug": "quantum-computing",
            "description": "Discuss algorithms, hardware, and practical applications of quantum computing.",
            "category": "Research",
            "icon": "⚛️",
            "banner": "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80",
            "member_count": 18420,
            "question_count": 324,
            "discussion_count": 87,
            "resource_count": 18,
            "difficulty": "Intermediate",
            "is_trending": True,
            "moderators": ["Dr. Maya Lin", "Prof. A. K. Rao"],
            "recent_questions": [
                {"title": "How do variational circuits scale with qubit count?", "answers": 9, "views": 214},
                {"title": "Best practices for debugging noisy intermediate-scale circuits", "answers": 7, "views": 181},
            ],
            "recent_discussions": [
                {"title": "What hardware should a beginner prototype on?", "replies": 11, "lastActivity": "2h ago"},
                {"title": "Sharing useful QPU benchmark resources", "replies": 6, "lastActivity": "4h ago"},
            ],
            "resources": [
                {"title": "Quantum computing roadmap", "type": "Guide"},
                {"title": "Open hardware benchmarks", "type": "Dataset"},
            ],
        },
        {
            "name": "Qiskit",
            "slug": "qiskit",
            "description": "A focused community for Qiskit users, tutorials, and SDK discussions.",
            "category": "Software",
            "icon": "🧪",
            "member_count": 13240,
            "question_count": 210,
            "discussion_count": 64,
            "resource_count": 12,
            "difficulty": "Beginner",
            "is_trending": False,
            "moderators": ["Nadia Cruz", "Theo Park"],
            "recent_questions": [
                {"title": "How to build a reusable transpilation workflow?", "answers": 5, "views": 143},
                {"title": "Best way to visualize measurement results in Qiskit", "answers": 4, "views": 98},
            ],
            "recent_discussions": [
                {"title": "Recommended Qiskit learning paths", "replies": 9, "lastActivity": "1d ago"},
                {"title": "Troubleshooting backend-specific execution errors", "replies": 8, "lastActivity": "3h ago"},
            ],
            "resources": [
                {"title": "Qiskit textbook notes", "type": "Notes"},
                {"title": "Circuit building templates", "type": "Templates"},
            ],
        },
        {
            "name": "Quantum Machine Learning",
            "slug": "quantum-machine-learning",
            "description": "Explore hybrid models, kernels, and quantum-enhanced learning methods.",
            "category": "AI",
            "icon": "🤖",
            "member_count": 9420,
            "question_count": 188,
            "discussion_count": 51,
            "resource_count": 10,
            "difficulty": "Advanced",
            "is_trending": True,
            "moderators": ["Liam Chen", "Sara Hassan"],
            "recent_questions": [
                {"title": "Can quantum kernels improve classical feature maps?", "answers": 6, "views": 127},
                {"title": "Comparing hybrid VQC training strategies", "answers": 5, "views": 112},
            ],
            "recent_discussions": [
                {"title": "How to evaluate model generalization in QML", "replies": 7, "lastActivity": "5h ago"},
                {"title": "Workflow for benchmarking QML pipelines", "replies": 5, "lastActivity": "1d ago"},
            ],
            "resources": [
                {"title": "QML paper digest", "type": "Reading list"},
                {"title": "Experiment notebook starter", "type": "Notebook"},
            ],
        },
        {
            "name": "Quantum Algorithms",
            "slug": "quantum-algorithms",
            "description": "Share ideas around Grover, Shor, phase estimation, and algorithm design.",
            "category": "Algorithms",
            "icon": "🧠",
            "member_count": 10880,
            "question_count": 276,
            "discussion_count": 72,
            "resource_count": 14,
            "difficulty": "Advanced",
            "is_trending": False,
            "moderators": ["Mina Patel", "Owen Brooks"],
            "recent_questions": [
                {"title": "When is amplitude amplification worth the overhead?", "answers": 8, "views": 156},
                {"title": "Practical tradeoffs in phase estimation implementations", "answers": 6, "views": 132},
            ],
            "recent_discussions": [
                {"title": "Algorithm selection for near-term hardware", "replies": 10, "lastActivity": "2h ago"},
                {"title": "How to explain complexity advantages clearly", "replies": 4, "lastActivity": "6h ago"},
            ],
            "resources": [
                {"title": "Algorithm design checklist", "type": "Guide"},
                {"title": "Performance comparison notes", "type": "Reference"},
            ],
        },
        {
            "name": "Quantum Hardware",
            "slug": "quantum-hardware",
            "description": "The place to discuss superconducting qubits, trapped ions, and hardware constraints.",
            "category": "Hardware",
            "icon": "🔧",
            "member_count": 7890,
            "question_count": 157,
            "discussion_count": 43,
            "resource_count": 11,
            "difficulty": "Intermediate",
            "is_trending": False,
            "moderators": ["Elena Torres", "Jules Kim"],
            "recent_questions": [
                {"title": "How does coherence time affect algorithm fidelity?", "answers": 4, "views": 94},
                {"title": "Comparing control electronics for trapped-ion systems", "answers": 3, "views": 71},
            ],
            "recent_discussions": [
                {"title": "What metrics matter most when choosing a platform?", "replies": 7, "lastActivity": "8h ago"},
                {"title": "Noise characterization practices", "replies": 5, "lastActivity": "1d ago"},
            ],
            "resources": [
                {"title": "Hardware selection cheat sheet", "type": "Reference"},
                {"title": "Calibration checklist", "type": "Checklist"},
            ],
        },
        {
            "name": "Quantum Error Correction",
            "slug": "quantum-error-correction",
            "description": "Discuss stabilizer codes, surface codes, and fault-tolerant design ideas.",
            "category": "Research",
            "icon": "🛡️",
            "member_count": 11650,
            "question_count": 231,
            "discussion_count": 59,
            "resource_count": 13,
            "difficulty": "Advanced",
            "is_trending": True,
            "moderators": ["Dr. Priya Shah", "Gabe Flores"],
            "recent_questions": [
                {"title": "How do decoding thresholds affect code choice?", "answers": 6, "views": 126},
                {"title": "Practical challenges of syndrome extraction", "answers": 5, "views": 109},
            ],
            "recent_discussions": [
                {"title": "Comparing distance-3 and distance-5 layouts", "replies": 8, "lastActivity": "3h ago"},
                {"title": "How to present error correction intuitively", "replies": 4, "lastActivity": "6h ago"},
            ],
            "resources": [
                {"title": "Surface code primer", "type": "Guide"},
                {"title": "Syndrome extraction notes", "type": "Notes"},
            ],
        },
        {
            "name": "Quantum Communication",
            "slug": "quantum-communication",
            "description": "Exchange ideas about QKD, entanglement, and secure communication protocols.",
            "category": "Communication",
            "icon": "📡",
            "member_count": 8750,
            "question_count": 144,
            "discussion_count": 39,
            "resource_count": 9,
            "difficulty": "Beginner",
            "is_trending": False,
            "moderators": ["Alicia Green", "Rafael Sol"],
            "recent_questions": [
                {"title": "How does BB84 detect eavesdropping?", "answers": 8, "views": 173},
                {"title": "What makes entanglement distribution difficult?", "answers": 5, "views": 121},
            ],
            "recent_discussions": [
                {"title": "What are the real-world limits of QKD?", "replies": 6, "lastActivity": "5h ago"},
                {"title": "How to explain teleportation clearly", "replies": 4, "lastActivity": "1d ago"},
            ],
            "resources": [
                {"title": "QKD fundamentals", "type": "Guide"},
                {"title": "Entanglement primer", "type": "Reference"},
            ],
        },
        {
            "name": "Optimization",
            "slug": "optimization",
            "description": "Discuss QAOA, annealing, and optimization strategies across quantum workflows.",
            "category": "Optimization",
            "icon": "📈",
            "member_count": 10140,
            "question_count": 183,
            "discussion_count": 48,
            "resource_count": 10,
            "difficulty": "Intermediate",
            "is_trending": True,
            "moderators": ["Camille Rivera", "Noah Bell"],
            "recent_questions": [
                {"title": "How should QAOA parameters be initialized?", "answers": 7, "views": 154},
                {"title": "What makes Max-Cut a useful benchmark?", "answers": 6, "views": 138},
            ],
            "recent_discussions": [
                {"title": "Best practices for comparing optimization ansatzes", "replies": 8, "lastActivity": "3h ago"},
                {"title": "When is quantum annealing worth it?", "replies": 5, "lastActivity": "7h ago"},
            ],
            "resources": [
                {"title": "Optimization playbook", "type": "Guide"},
                {"title": "Benchmarking worksheet", "type": "Worksheet"},
            ],
        },
        {
            "name": "Quantum Chemistry",
            "slug": "quantum-chemistry",
            "description": "Explore simulations, molecular modeling, and chemistry applications of quantum computing.",
            "category": "Chemistry",
            "icon": "🧪",
            "member_count": 9320,
            "question_count": 172,
            "discussion_count": 46,
            "resource_count": 8,
            "difficulty": "Intermediate",
            "is_trending": False,
            "moderators": ["Dr. Amara Singh", "Tom Reed"],
            "recent_questions": [
                {"title": "How do we model molecular Hamiltonians efficiently?", "answers": 5, "views": 118},
                {"title": "Which chemistry problems benefit most from quantum simulation?", "answers": 4, "views": 97},
            ],
            "recent_discussions": [
                {"title": "Recommended resources for chemistry use cases", "replies": 6, "lastActivity": "1d ago"},
                {"title": "How to explain chemical applications in demos", "replies": 3, "lastActivity": "4h ago"},
            ],
            "resources": [
                {"title": "Chemistry simulation overview", "type": "Guide"},
                {"title": "Molecular dataset notes", "type": "Reference"},
            ],
        },
        {
            "name": "Beginner Zone",
            "slug": "beginner-zone",
            "description": "A welcoming place for new learners to ask foundational questions and share progress.",
            "category": "Community",
            "icon": "🌱",
            "member_count": 14320,
            "question_count": 286,
            "discussion_count": 79,
            "resource_count": 15,
            "difficulty": "Beginner",
            "is_trending": True,
            "moderators": ["Iris Lane", "Dev Sen"],
            "recent_questions": [
                {"title": "What should a first-time learner study first?", "answers": 11, "views": 201},
                {"title": "How do I choose between classical and quantum tools?", "answers": 9, "views": 167},
            ],
            "recent_discussions": [
                {"title": "How to get started with a first quantum circuit", "replies": 12, "lastActivity": "2h ago"},
                {"title": "Best beginner-friendly learning paths", "replies": 10, "lastActivity": "6h ago"},
            ],
            "resources": [
                {"title": "Beginner essentials", "type": "Guide"},
                {"title": "Starter checklist", "type": "Checklist"},
            ],
        },
    ]

    for item in communities_data:
        community = Community(**item)
        db.add(community)

    await db.commit()


async def seed_learn_content(db: AsyncSession):
    article_count = await db.execute(select(func.count(KnowledgeArticle.id)))
    if article_count.scalar() > 0:
        print("[SEED] Learn content already exists. Skipping seed.")
        return

    print("[SEED] Seeding learn content...")

    article_templates = [
        {
            "title": "A gentle introduction to qubits",
            "content": "# A gentle introduction to qubits\n\nQubits are the fundamental unit of information in quantum computing. Unlike classical bits, qubits can exist in superpositions that let quantum systems express richer states.\n\n## Why it matters\n- Superposition enables compact state representation.\n- Entanglement creates correlations that classical systems cannot reproduce.\n- Measurement collapses the quantum state and reveals one outcome.\n",
            "category": "Foundations",
            "difficulty": "Beginner",
            "slug": "gentle-introduction-to-qubits",
            "reading_time_minutes": 6,
            "is_featured": True,
            "is_instructor_verified": True,
        },
        {
            "title": "From circuits to execution in Qiskit",
            "content": "# From circuits to execution in Qiskit\n\nA practical workflow for building, transpiling, and running circuits is central to learning Qiskit. Start with simple one- and two-qubit circuits before moving to parameterized routines.\n\n## Suggested steps\n1. Build a circuit.\n2. Add measurements.\n3. Execute it on a simulator.\n4. Inspect the results.\n",
            "category": "Qiskit",
            "difficulty": "Intermediate",
            "slug": "from-circuits-to-execution-in-qiskit",
            "reading_time_minutes": 8,
            "is_featured": True,
            "is_instructor_verified": True,
        },
        {
            "title": "Why error correction matters in near-term devices",
            "content": "# Why error correction matters\n\nNoise and decoherence make long computations unreliable. Error correction is the mechanism by which quantum systems can encode logical information in a way that tolerates local faults.\n",
            "category": "Research",
            "difficulty": "Advanced",
            "slug": "why-error-correction-matters-in-near-term-devices",
            "reading_time_minutes": 7,
            "is_featured": True,
            "is_instructor_verified": True,
        },
    ]

    for article_data in article_templates:
        article = KnowledgeArticle(
            id=str(uuid.uuid4()),
            author_id="admin_quantum",
            **article_data,
        )
        db.add(article)

    resource_templates = [
        {
            "title": "Quantum computing primer",
            "description": "A compact overview of the core concepts behind quantum computing.",
            "type": "external_link",
            "url": "https://qiskit.org/learn",
            "category": "Guide",
            "downloads_or_views": 182,
        },
        {
            "title": "Hands-on tutorial: building your first circuit",
            "description": "A beginner-friendly walkthrough for constructing and simulating quantum circuits.",
            "type": "slides",
            "url": "https://learn.qiskit.org/course/basics",
            "category": "Tutorial",
            "downloads_or_views": 118,
        },
        {
            "title": "Error correction notes",
            "description": "Reference notes covering stabilizer codes and syndrome measurement.",
            "type": "lecture_notes",
            "url": "https://quantum-computing.ibm.com/services/resources",
            "category": "Reference",
            "downloads_or_views": 97,
        },
    ]

    for resource_data in resource_templates:
        resource = Resource(
            id=str(uuid.uuid4()),
            uploaded_by="admin_quantum",
            **resource_data,
        )
        db.add(resource)

    await db.commit()


async def seed_questions(db: AsyncSession):
    # Check if we already have questions seeded
    q_check = await db.execute(select(func.count(Question.id)))
    if q_check.scalar() > 0:
        print("[SEED] Questions already exist. Skipping seed.")
        return

    print("[SEED] Starting database seeding...")

    # 1. CREATE MOCK USERS (Exactly 10 Users)
    users_data = [
        {"username": "quantum_wizard", "email": "wizard@quantum.edu", "role": "instructor", "rank": "Quantum Master", "points": 1250},
        {"username": "qiskit_expert", "email": "expert@qiskit.org", "role": "instructor", "rank": "Qiskit Advocate", "points": 980},
        {"username": "schrodinger_cat", "email": "cat@box.org", "role": "student", "rank": "Quantum Beginner", "points": 120},
        {"username": "dirac_delta", "email": "dirac@physics.com", "role": "student", "rank": "Quantum Explorer", "points": 450},
        {"username": "bell_state", "email": "bell@entangled.net", "role": "student", "rank": "Quantum Enthusiast", "points": 310},
        {"username": "alice_quantum", "email": "alice@teleport.net", "role": "student", "rank": "Quantum Beginner", "points": 95},
        {"username": "bob_classical", "email": "bob@classical.net", "role": "student", "rank": "Classical Exile", "points": 40},
        {"username": "hadamard_hacker", "email": "hacker@hadamard.io", "role": "student", "rank": "Quantum Explorer", "points": 510},
        {"username": "admin_quantum", "email": "admin@quantum.community", "role": "admin", "rank": "Community Admin", "points": 2000},
        {"username": "junior_learner", "email": "junior_learner@example.com", "role": "student", "rank": "Quantum Beginner", "points": 10},
    ]

    users = []
    for ud in users_data:
        res = await db.execute(select(User).where(User.username == ud["username"]))
        user = res.scalars().first()
        if not user:
            user = User(
                id=str(uuid.uuid4()),
                username=ud["username"],
                email=ud["email"],
                hashed_password=get_password_hash("Password123!"),
                role=ud["role"],
                learning_points=ud["points"],
                learning_rank=ud["rank"],
                is_active=True,
            )
            db.add(user)
            await db.flush()
            
            # Create matching Profile
            profile = Profile(
                id=str(uuid.uuid4()),
                user_id=user.id,
                bio=f"Hey there, I am {user.username}. Obsessed with quantum mechanics and computation.",
                institution="Quantum Tech Institute",
                learning_rank=user.learning_rank,
                learning_points=user.learning_points
            )
            db.add(profile)
        users.append(user)

    await db.commit()
    user_map = {u.username: u for u in users}

    # 2. SEED TAGS (Deferred until raw_questions is defined)

    # 3. SEED QUESTIONS (Exactly 30 Questions distributed across categories)
    now = datetime.utcnow()
    raw_questions = [
        {
            "title": "Understanding the Phase Relationship in a CNOT Gate",
            "content": "I am trying to understand how a controlled-NOT gate affects the phase of the target qubit. If the control qubit is in a superposition state $|+\\rangle$, does it alter the phase of the target qubit? What happens when the target is also in $|-\\rangle$? Please explain mathematically.",
            "category": "Quantum Gates", "difficulty": "intermediate", "tags": ["quantum-gates", "cnot", "math"],
            "author": "hadamard_hacker", "views": 450, "votes": 12, "days_ago": 28, "status": "published"
        },
        {
            "title": "Why is the Hadamard Gate its own inverse?",
            "content": "Can someone mathematically explain why applying the Hadamard gate twice returns the qubit to its original state? I know that $H^2 = I$, but I want to see the matrix multiplication details and the physical intuition behind it on the Bloch sphere.",
            "category": "Quantum Gates", "difficulty": "beginner", "tags": ["hadamard", "quantum-gates", "math"],
            "author": "schrodinger_cat", "views": 210, "votes": 5, "days_ago": 25, "status": "resolved"
        },
        {
            "title": "How to retrieve statevector from Aer simulator in Qiskit v1.0?",
            "content": "Since Qiskit 1.0, the old `execute(circuit, simulator)` function is deprecated or removed. What is the correct modern syntax to run a simple circuit and retrieve its final Statevector using `qiskit_aer` or standard primitives?",
            "category": "Qiskit", "difficulty": "beginner", "tags": ["qiskit", "simulation", "statevector"],
            "author": "alice_quantum", "views": 590, "votes": 18, "days_ago": 22, "status": "resolved"
        },
        {
            "title": "Transpilation error with custom coupling map in Qiskit",
            "content": "I am trying to map a 5-qubit GHZ state to a heavy-hex coupling map, but the transpiler fails with routing errors. I defined `coupling_map = [[0, 1], [1, 2], [2, 3], [3, 4]]`. Why is the transpiler unable to find a route, and how can I resolve this?",
            "category": "Qiskit", "difficulty": "advanced", "tags": ["qiskit", "transpiler", "hardware"],
            "author": "qiskit_expert", "views": 180, "votes": 7, "days_ago": 20, "status": "published"
        },
        {
            "title": "Implementation of Shor's Algorithm for Factoring 15",
            "content": "I am writing a Qiskit circuit to factor 15. Why does the order-finding circuit require exactly 8 qubits for the register, and what modular exponentiation gate are we using for $a=7$? Is there a way to simplify this to run on fewer qubits?",
            "category": "Algorithms", "difficulty": "advanced", "tags": ["shors-algorithm", "math", "algorithms"],
            "author": "quantum_wizard", "views": 840, "votes": 34, "days_ago": 19, "status": "published"
        },
        {
            "title": "Query complexity of Grover's Search Algorithm",
            "content": "Why is the speedup in Grover's algorithm only quadratic ($O(\\sqrt{N})$) and not exponential ($O(\\log N)$) compared to classical unstructured search? I heard there is a tight lower bound proof. Can someone explain the essence of the hybrid method proof?",
            "category": "Algorithms", "difficulty": "intermediate", "tags": ["grover", "algorithms", "math"],
            "author": "dirac_delta", "views": 320, "votes": 15, "days_ago": 18, "status": "resolved"
        },
        {
            "title": "Introduction to the Surface Code and Syndromes",
            "content": "I am studying surface codes for error correction. How are the X and Z stabilizers measured without collapsing the superposition state of the data qubits? What is the physical layout of auxiliary qubits relative to data qubits?",
            "category": "Error Correction", "difficulty": "advanced", "tags": ["error-correction", "surface-code", "stabilizers"],
            "author": "hadamard_hacker", "views": 290, "votes": 14, "days_ago": 17, "status": "published"
        },
        {
            "title": "Difference between Bit-Flip and Phase-Flip codes",
            "content": "How does Shor's 9-qubit code protect against both bit-flip and phase-flip errors simultaneously? Can we achieve the same level of protection with fewer than 9 qubits (e.g. Steane 7-qubit code)?",
            "category": "Error Correction", "difficulty": "intermediate", "tags": ["error-correction", "stabilizers"],
            "author": "bell_state", "views": 150, "votes": 4, "days_ago": 15, "status": "published"
        },
        {
            "title": "Superconducting Qubits vs. Trapped Ions",
            "content": "What are the current physical limitations of superconducting transmon qubits compared to trapped ion systems? I am interested in gate fidelities, coherence times ($T_1, T_2$), and overall scaling bottlenecks for both architectures.",
            "category": "Hardware", "difficulty": "intermediate", "tags": ["hardware", "superconducting", "trapped-ions"],
            "author": "qiskit_expert", "views": 410, "votes": 20, "days_ago": 14, "status": "published"
        },
        {
            "title": "Qubit Coherence Time (T1 and T2) Explained",
            "content": "Could someone explain the physical difference between longitudinal relaxation time $T_1$ (energy relaxation) and transverse dephasing time $T_2$ (phase relaxation)? Why is $T_2$ always less than or equal to $2T_1$?",
            "category": "Hardware", "difficulty": "beginner", "tags": ["hardware", "physics"],
            "author": "schrodinger_cat", "views": 280, "votes": 9, "days_ago": 13, "status": "resolved"
        },
        {
            "title": "Variational Quantum Classifiers (VQC) using Parameterized Circuits",
            "content": "How do we optimize the rotational angles of a parameterized quantum circuit (PQC) for binary classification? What are the standard loss functions, and how do we calculate the parameter gradients on real quantum hardware?",
            "category": "Quantum ML", "difficulty": "intermediate", "tags": ["qml", "optimization"],
            "author": "dirac_delta", "views": 330, "votes": 11, "days_ago": 12, "status": "published"
        },
        {
            "title": "Barren Plateaus in Quantum Neural Networks",
            "content": "What strategies exist to mitigate barren plateaus (vanishing gradients) during the training of deep QNNs? I read that using local cost functions instead of global cost functions can help, but I do not understand the mathematical difference.",
            "category": "Quantum ML", "difficulty": "advanced", "tags": ["qml", "optimization"],
            "author": "quantum_wizard", "views": 250, "votes": 16, "days_ago": 10, "status": "published"
        },
        {
            "title": "Setting up QAOA for Max-Cut Problem",
            "content": "I am trying to solve a Max-Cut problem on a 4-regular graph using QAOA in Qiskit. How do I construct the cost Hamiltonian and parameterize the mixer Hamiltonian? Any code snippets or guidelines would be highly appreciated.",
            "category": "Optimization", "difficulty": "intermediate", "tags": ["qaoa", "optimization", "max-cut"],
            "author": "bell_state", "views": 390, "votes": 13, "days_ago": 9, "status": "resolved"
        },
        {
            "title": "Adiabatic Quantum Computation vs. Quantum Annealing",
            "content": "What is the theoretical difference between true adiabatic quantum computing (which is universal) and commercial D-Wave quantum annealers? Why are annealers restricted to Ising model optimization and not universal gate operations?",
            "category": "Optimization", "difficulty": "advanced", "tags": ["optimization"],
            "author": "dirac_delta", "views": 270, "votes": 8, "days_ago": 8, "status": "published"
        },
        {
            "title": "BB84 Protocol Security against Eavesdropping",
            "content": "How does the BB84 quantum key distribution (QKD) protocol detect the presence of an eavesdropper (Eve)? What is the maximum error rate (QBER) that Alice and Bob can tolerate before they must discard the key?",
            "category": "Communication", "difficulty": "beginner", "tags": ["qkd", "communication", "bb84"],
            "author": "alice_quantum", "views": 440, "votes": 22, "days_ago": 7, "status": "resolved"
        },
        {
            "title": "Quantum Teleportation Protocol Steps",
            "content": "Why is classical communication required in the quantum teleportation protocol? Can we use teleportation to transmit information faster than the speed of light? Please clarify the role of Bell measurement and classical corrections.",
            "category": "Communication", "difficulty": "beginner", "tags": ["communication", "entanglement"],
            "author": "bob_classical", "views": 310, "votes": 10, "days_ago": 6, "status": "published"
        },
        {
            "title": "What is the physical significance of the Bloch Sphere?",
            "content": "How do single-qubit rotations correspond to paths on the Bloch sphere? Why does a 3D sphere represent a 2-dimensional complex vector space? And why can we not represent two-qubit systems with Bloch spheres?",
            "category": "Quantum Gates", "difficulty": "beginner", "tags": ["bloch-sphere", "quantum-gates", "math"],
            "author": "schrodinger_cat", "views": 190, "votes": 3, "days_ago": 5, "status": "published"
        },
        {
            "title": "Saving a circuit to QASM and loading it back",
            "content": "What is the recommended syntax in Qiskit v1.0 to export a `QuantumCircuit` to an OpenQASM 3.0 string, and how do we reconstruct a circuit from a QASM file? The old methods seem to trigger deprecation warnings.",
            "category": "Qiskit", "difficulty": "beginner", "tags": ["qiskit"],
            "author": "alice_quantum", "views": 230, "votes": 4, "days_ago": 4, "status": "published"
        },
        {
            "title": "Deutsch-Jozsa Algorithm explanation",
            "content": "Can someone walk through the Deutsch-Jozsa algorithm step-by-step for a 2-qubit function? I want to see the mathematical transformation of states at each stage, especially how the phase kickback oracle operates.",
            "category": "Algorithms", "difficulty": "beginner", "tags": ["algorithms", "math"],
            "author": "bob_classical", "views": 170, "votes": 2, "days_ago": 3, "status": "published"
        },
        {
            "title": "What are stabilizer generators?",
            "content": "In stabilizer formalism for quantum error correction, how do we find the generators for a given stabilizer group? How does this mathematically simplify the representation of large entangled states?",
            "category": "Error Correction", "difficulty": "advanced", "tags": ["error-correction", "stabilizers", "math"],
            "author": "hadamard_hacker", "views": 160, "votes": 5, "days_ago": 2, "status": "published"
        },
        # 10 NEW Questions to bring total questions to exactly 30:
        {
            "title": "Is Qiskit's ParameterExpression serializable in json?",
            "content": "I am working on a variational algorithm and need to save the optimization logs including the parameters. When attempting to dump a Qiskit `ParameterExpression` into a JSON file, it crashes. Is there a built-in serializer or must I cast them to float?",
            "category": "Qiskit", "difficulty": "beginner", "tags": ["qiskit", "parameter-expression"],
            "author": "qiskit_expert", "views": 140, "votes": 3, "days_ago": 11, "status": "published"
        },
        {
            "title": "Shor's 9-qubit code vs Steane's 7-qubit code error probability",
            "content": "Assuming a depolarizing channel with error rate $p$, which code provides a lower logical error rate? Shor's code uses 9 qubits to protect 1, while Steane's code uses 7. Let's do the threshold error analysis comparison.",
            "category": "Error Correction", "difficulty": "advanced", "tags": ["error-correction", "stabilizers"],
            "author": "hadamard_hacker", "views": 220, "votes": 9, "days_ago": 13, "status": "published"
        },
        {
            "title": "Quantum Key Distribution via satellite links obstacles",
            "content": "What are the major atmospheric obstacles when conducting BB84 QKD from low-Earth orbit (LEO) satellites to ground stations? How do we mitigate photon loss and maintain depolarization alignment across long distances?",
            "category": "Communication", "difficulty": "advanced", "tags": ["qkd", "communication", "satellite"],
            "author": "comms_expert", "views": 250, "votes": 10, "days_ago": 14, "status": "published"
        },
        {
            "title": "Grover's Oracle with multiple matching items query counts",
            "content": "If we have $M$ solutions in a database of size $N$, how does the number of Grover iterations change? I read it shifts from $\\frac{\\pi}{4}\\sqrt{N}$ to $\\frac{\\pi}{4}\\sqrt{N/M}$. Does it fail if we run too many iterations?",
            "category": "Algorithms", "difficulty": "intermediate", "tags": ["grover", "algorithms"],
            "author": "dirac_delta", "views": 310, "votes": 12, "days_ago": 15, "status": "resolved"
        },
        {
            "title": "Calculating partition functions using QAOA circuits",
            "content": "Can we map the thermodynamic partition function of a classical Ising model to a QAOA optimizer? How does the temperature parameter enter the mixer and cost Hamiltonians, and what variational ansatze are recommended?",
            "category": "Optimization", "difficulty": "advanced", "tags": ["qaoa", "optimization"],
            "author": "opt_wizard", "views": 190, "votes": 8, "days_ago": 16, "status": "published"
        },
        {
            "title": "Gradient estimation in VQE: parameter shift vs finite difference",
            "content": "VQE optimization requires gradient evaluations. What is the mathematical justification of the parameter shift rule over simple finite differences? Does parameter shift remain robust under quantum hardware noise?",
            "category": "Quantum ML", "difficulty": "intermediate", "tags": ["vqe", "qml"],
            "author": "qml_enthusiast", "views": 280, "votes": 14, "days_ago": 17, "status": "published"
        },
        {
            "title": "Physical design bottlenecks in trapped-ion shuttling architectures",
            "content": "In CCD (Quantum Charge-Coupled Device) architecture, ions are physically shuttled between trapping zones. What are the key decoherence mechanisms triggered by shuttling, and how do stray electric fields limit gate speed?",
            "category": "Hardware", "difficulty": "advanced", "tags": ["hardware", "trapped-ions"],
            "author": "hardware_eng", "views": 160, "votes": 7, "days_ago": 19, "status": "published"
        },
        {
            "title": "What is OpenQASM 3.0 layout for classical conditionals?",
            "content": "I am trying to program mid-circuit measurements and classical feedforward logic. How does OpenQASM 3.0 declare classical registers and conditional statements? Give a basic Qiskit-compatible syntax script.",
            "category": "Qiskit", "difficulty": "intermediate", "tags": ["qiskit"],
            "author": "expert@qiskit.org", "views": 120, "votes": 3, "days_ago": 21, "status": "published"
        },
        {
            "title": "Bloch sphere rotation for arbitrary angles calculations",
            "content": "How do we write the unitary rotation operator $R_n(\\theta)$ for an arbitrary axis vector $\\vec{n}$ on the Bloch sphere? Please show the connection to Pauli matrices $\\vec{\\sigma}$ and Euler rotation parameters.",
            "category": "Quantum Gates", "difficulty": "beginner", "tags": ["bloch-sphere", "quantum-gates"],
            "author": "junior_learner", "views": 180, "votes": 4, "days_ago": 23, "status": "published"
        },
        {
            "title": "Superposition of states in double-slit experiment analogy limit",
            "content": "Is the quantum superposition of states mathematically equivalent to classical wave interference in a double-slit experiment? What breaks this classical analogy (e.g., measurement collapsibility, entanglement)?",
            "category": "Quantum Gates", "difficulty": "beginner", "tags": ["superposition", "physics"],
            "author": "junior_learner", "views": 200, "votes": 6, "days_ago": 24, "status": "published"
        }
    ]

    # Resolve email logins for custom author string labels if they match logins
    email_map = {
        "quantum_wizard": "quantum_wizard",
        "qiskit_expert": "qiskit_expert",
        "schrodinger_cat": "schrodinger_cat",
        "dirac_delta": "dirac_delta",
        "bell_state": "bell_state",
        "alice_quantum": "alice_quantum",
        "bob_classical": "bob_classical",
        "hadamard_hacker": "hadamard_hacker",
        "admin_quantum": "admin_quantum",
        "junior_learner": "junior_learner",
        "comms_expert": "quantum_wizard", # fallback maps
        "opt_wizard": "quantum_wizard",
        "qml_enthusiast": "qiskit_expert",
        "hardware_eng": "qiskit_expert",
        "expert@qiskit.org": "qiskit_expert"
    }

    # 2. SEED TAGS (Dynamically gathered from raw_questions)
    tags_list = set()
    for rq in raw_questions:
        for t in rq["tags"]:
            tags_list.add(t.strip().lower())
            
    tag_objects = {}
    for t_name in tags_list:
        res = await db.execute(select(Tag).where(func.lower(Tag.name) == t_name.lower()))
        tag = res.scalars().first()
        if not tag:
            tag = Tag(id=str(uuid.uuid4()), name=t_name)
            db.add(tag)
            await db.flush()
        tag_objects[t_name] = tag
    await db.commit()

    questions_inserted = []
    for rq in raw_questions:
        uname = email_map.get(rq["author"], "junior_learner")
        author = user_map[uname]
        q_id = str(uuid.uuid4())
        slug = await get_unique_slug(db, rq["title"])
        created_time = now - timedelta(days=rq["days_ago"])
        
        q = Question(
            id=q_id,
            title=rq["title"],
            content=rq["content"],
            category=rq["category"],
            difficulty=rq["difficulty"],
            author_id=author.id,
            slug=slug,
            view_count=rq["views"],
            vote_count=rq["votes"],
            status=rq["status"],
            is_deleted=False,
            created_at=created_time,
            updated_at=created_time
        )
        db.add(q)
        
        for t_name in rq["tags"]:
            tag = tag_objects[t_name]
            q.tag_relations.append(tag)
            
        await db.flush()
        questions_inserted.append(q)

    await db.commit()

    # 4. SEED ANSWERS (Exactly 60 Answers)
    answers_count = 0
    
    # 4.1 Set up specific high-quality answers first
    raw_answers = [
        {"q_idx": 0, "author": "qiskit_expert", "content": "Yes, it does! This is known as **phase kickback**. When you apply a CNOT gate where the target is in the state $|-\\rangle = (|0\\rangle - |1\\rangle)/\\sqrt{2}$ and the control is in a state $|\\psi\\rangle$, the CNOT acts as:\n\n$$\\text{CNOT} |c\\rangle |-\\rangle = (-1)^c |c\\rangle |-\\rangle$$\n\nThus, if the control is in $|+\\rangle$, it kicks back a negative phase to the control, shifting the control state from $|+\\rangle$ to $|-\\rangle$.", "votes": 15, "is_accepted": True},
        {"q_idx": 0, "author": "quantum_wizard", "content": "To add to the excellent math above, physically this happens because CNOT changes the basis of the control qubit depending on the target qubit. Phase kickback is the foundation of many algorithms like Deutsch-Jozsa and Shor's algorithm.", "votes": 8, "is_accepted": False},
        {"q_idx": 1, "author": "dirac_delta", "content": "Mathematically, the Hadamard matrix is:\n\n$$H = \\frac{1}{\\sqrt{2}} \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$$\n\nIf you multiply it by itself:\n\n$$H^2 = \\frac{1}{2} \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix} \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix} = \\frac{1}{2} \\begin{pmatrix} 2 & 0 \\\\ 0 & 2 \\end{pmatrix} = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix} = I$$\n\nOn the Bloch sphere, H is a $180^\\circ$ rotation around the diagonal X+Z axis. Doing a $180^\\circ$ rotation twice returns the state back to its start point.", "votes": 9, "is_accepted": True},
        {"q_idx": 2, "author": "qiskit_expert", "content": "In Qiskit 1.0, you should use the `Statevector` class from `qiskit.quantum_info` directly, or use the new `StatevectorSampler` primitive. Here is the direct way:\n\n```python\nfrom qiskit import QuantumCircuit\nfrom qiskit.quantum_info import Statevector\n\nqc = QuantumCircuit(2)\nqc.h(0)\nqc.cx(0, 1)\n\n# Get Statevector directly\nstate = Statevector.from_instruction(qc)\nprint(state)\n```", "votes": 25, "is_accepted": True},
        {"q_idx": 2, "author": "hadamard_hacker", "content": "Excellent answer! Just to add, if you want to run simulations with noise, you should use the new Aer simulator runner. But for clean statevectors, `Statevector.from_instruction` is much cleaner than compiling a job.", "votes": 4, "is_accepted": False},
        {"q_idx": 4, "author": "quantum_wizard", "content": "The order-finding step requires finding the period $r$ of $f(x) = a^x \\pmod{N}$. To obtain enough precision to retrieve $r$ via continued fractions, we need $2m$ qubits where $N^2 \\le 2^{2m} < 2^{2m+1}$. For $N=15$, $15^2 = 225$. The smallest power of 2 greater than 225 is $256 = 2^8$, which is why 8 qubits are required for the precision register.", "votes": 22, "is_accepted": False},
        {"q_idx": 4, "author": "dirac_delta", "content": "We can optimize Shor's algorithm for $N=15$ using only 5 qubits! By using an iterative phase estimation method (semi-classical Fourier transform), we can reuse a single control qubit, reducing the register size from 8 qubits down to just 1 control qubit and 4 target qubits.", "votes": 19, "is_accepted": False},
        {"q_idx": 5, "author": "quantum_wizard", "content": "The quadratic speedup is a fundamental limit of unstructured search. The hybrid method proof (by Bennett, Bernstein, Brassard, and Vazirani) shows that if you query the oracle, you can only shift the state vector by at most $O(1/\\sqrt{N})$ in Euclidean distance per query. To achieve a constant success probability, you need a cumulative rotation of $O(1)$, which requires at least $\\Omega(\\sqrt{N})$ queries.", "votes": 18, "is_accepted": True},
        {"q_idx": 9, "author": "dirac_delta", "content": "$T_1$ is the thermal relaxation time. It represents the time it takes for a qubit to decay from the excited state $|1\\rangle$ to the ground state $|0\\rangle$ (longitudinal relaxation).\n\n$T_2$ is the dephasing time, indicating the loss of phase coherence (transverse relaxation). Transverse relaxation is limited by both energy decay ($2T_1$) and pure dephasing ($T_\\phi$), yielding the relationship:\n\n$$\\frac{1}{T_2} = \\frac{1}{2T_1} + \\frac{1}{T_\\phi}$$\n\nIf there is no pure dephasing ($T_\\phi \\to \\infty$), we get the theoretical upper bound $T_2 = 2T_1$.", "votes": 14, "is_accepted": True},
        {"q_idx": 12, "author": "qiskit_expert", "content": "For a Max-Cut problem on a graph $G=(V, E)$, the cost Hamiltonian is:\n\n$$H_C = \\frac{1}{2} \\sum_{(i,j) \\in E} (I - Z_i Z_j)$$\n\nIn Qiskit, you can construct this by summing up the Kronecker product of Z operators for all edges. The mixer Hamiltonian is simple single-qubit X rotations:\n\n$$H_M = \\sum_{i \\in V} X_i$$", "votes": 12, "is_accepted": True},
        {"q_idx": 14, "author": "bell_state", "content": "Eve's measurements inevitably perturb the state of the qubits. If Eve measures in a random basis, she gets the correct result 50% of the time, but for the other 50% she introduces a random state. When Alice and Bob compare their sifted key bits, they will detect a Quantum Bit Error Rate (QBER) of 25% if Eve measures every qubit. The theoretical threshold is around 11% before they must discard the key.", "votes": 16, "is_accepted": True},
    ]

    answers_inserted = []
    # Add explicit answers first
    for ra in raw_answers:
        q = questions_inserted[ra["q_idx"]]
        uname = email_map.get(ra["author"], "junior_learner")
        author = user_map[uname]
        created_time = q.created_at + timedelta(hours=12)
        ans = Answer(
            id=str(uuid.uuid4()),
            content=ra["content"],
            author_id=author.id,
            question_id=q.id,
            is_accepted=ra["is_accepted"],
            vote_count=ra["votes"],
            created_at=created_time,
            updated_at=created_time
        )
        db.add(ans)
        await db.flush()
        answers_inserted.append(ans)
        answers_count += 1

    # 4.2 Fill up to exactly 60 answers across the 30 questions
    q_index = 0
    while answers_count < 60:
        q = questions_inserted[q_index % 30]
        # Skip if already has 3 answers to distribute them nicely
        ans_author_uname = list(user_map.keys())[answers_count % 10]
        author = user_map[ans_author_uname]
        
        # Don't let author answer their own question
        if q.author_id == author.id:
            ans_author_uname = list(user_map.keys())[(answers_count + 1) % 10]
            author = user_map[ans_author_uname]

        created_time = q.created_at + timedelta(days=1, hours=answers_count % 12)
        
        # Generate varied responses
        res_contents = [
            f"Regarding your query on **{q.title}**: The analytical solution is derived by checking the state vector mapping. Applying the operators yields a corresponding state transformation. Setting this up on Qiskit using standard gate matrices shows the same distribution. I suggest checking the eigenvalues of your Hamiltonian.",
            f"I ran a numerical simulation for **{q.title}** on Qiskit Aer simulator. The gate fidelity stays above 99.2% under amplitude damping noise models, but dephasing noise degrades the results rapidly once circuit depth exceeds 15 gates. I recommend using dynamic decoupling sequences.",
            f"Interesting topic! To get a detailed understanding of **{q.title}**, you should read the Nielsen & Chuang textbook, specifically Chapter 4 on quantum circuits and dynamics. The matrix representations there resolve the exact coordinate transforms you need."
        ]
        
        ans = Answer(
            id=str(uuid.uuid4()),
            content=res_contents[answers_count % 3],
            author_id=author.id,
            question_id=q.id,
            is_accepted=(answers_count % 7 == 0),
            vote_count=(answers_count * 3) % 15,
            created_at=created_time,
            updated_at=created_time
        )
        db.add(ans)
        await db.flush()
        answers_inserted.append(ans)
        answers_count += 1
        q_index += 1

    await db.commit()

    # 5. SEED COMMENTS (Exactly 80 comments distributed across questions and answers)
    comments_count = 0
    
    # 5.1 Add comments to questions (40 comments)
    for i in range(40):
        q = questions_inserted[i % 30]
        author_uname = list(user_map.keys())[(i + 2) % 10]
        author = user_map[author_uname]
        
        q_comments = [
            "This is really helpful! Thanks for describing the physical problem.",
            "Can you write down the exact Hamiltonian matrix you are using for this model?",
            "I am hitting a similar bug in my simulator runs, hope someone answers soon.",
            "Does this result hold true under finite temperature relaxation?"
        ]
        
        comment = Comment(
            id=str(uuid.uuid4()),
            content=q_comments[i % 4],
            author_id=author.id,
            parent_type="question",
            parent_id=q.id,
            created_at=q.created_at + timedelta(minutes=(i * 10) + 15)
        )
        db.add(comment)
        comments_count += 1

    # 5.2 Add comments to answers (40 comments)
    for i in range(40):
        a = answers_inserted[i % 60]
        author_uname = list(user_map.keys())[(i + 4) % 10]
        author = user_map[author_uname]
        
        a_comments = [
            "Great explanation! That Bloch sphere rotation is much clearer now.",
            "Are you sure about the factor of 1/2 in the dephasing rate formula?",
            "Perfect. This compiles and executes cleanly in Qiskit v1.0, thanks!",
            "I checked Nielsen & Chuang and this matches their derivation exactly."
        ]
        
        comment = Comment(
            id=str(uuid.uuid4()),
            content=a_comments[i % 4],
            author_id=author.id,
            parent_type="answer",
            parent_id=a.id,
            created_at=a.created_at + timedelta(minutes=(i * 12) + 20)
        )
        db.add(comment)
        comments_count += 1

    await db.commit()

    # 6. SEED VOTES (Cast ~180 initial votes)
    votes_count = 0
    voted_pairs = set()
    for i in range(90):
        q = questions_inserted[i % 30]
        v_user = users[i % 10]
        pair = (v_user.id, "question", q.id)
        if q.author_id != v_user.id and pair not in voted_pairs:
            vote = Vote(
                id=str(uuid.uuid4()),
                user_id=v_user.id,
                parent_type="question",
                parent_id=q.id,
                value=(1 if i % 4 != 0 else -1) # mostly upvotes
            )
            db.add(vote)
            voted_pairs.add(pair)
            votes_count += 1
            
    for i in range(90):
        a = answers_inserted[i % 60]
        v_user = users[(i + 3) % 10]
        pair = (v_user.id, "answer", a.id)
        if a.author_id != v_user.id and pair not in voted_pairs:
            vote = Vote(
                id=str(uuid.uuid4()),
                user_id=v_user.id,
                parent_type="answer",
                parent_id=a.id,
                value=(1 if i % 5 != 0 else -1)
            )
            db.add(vote)
            voted_pairs.add(pair)
            votes_count += 1

    await db.commit()

    # 7. SEED BOOKMARKS (Cast ~25 bookmarks)
    bookmarks_count = 0
    bookmarked_pairs = set()
    for i in range(25):
        q = questions_inserted[(i * 3) % 30]
        b_user = users[i % 10]
        pair = (b_user.id, q.id)
        # Ensure unique bookmarks
        if pair not in bookmarked_pairs:
            bk = Bookmark(
                id=str(uuid.uuid4()),
                user_id=b_user.id,
                question_id=q.id,
                created_at=q.created_at + timedelta(days=2)
            )
            db.add(bk)
            bookmarked_pairs.add(pair)
            bookmarks_count += 1
            
    await db.commit()
    print(f"[SEED] Success! Populated: 10 Users, {len(questions_inserted)} Questions, {answers_count} Answers, {comments_count} Comments, {votes_count} Votes, {bookmarks_count} Bookmarks.")

if __name__ == "__main__":
    # Test runner
    pass
