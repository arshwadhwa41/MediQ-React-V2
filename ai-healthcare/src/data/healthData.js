export const healthCategories = [
  {
    id: "infectious",
    name: "Infectious & Viral Diseases",
    icon: "🦠",
    desc: "Fevers, viral, bacterial & seasonal infections",
    diseases: [
      {
        id: "dengue",
        name: "Dengue / Viral Fever",
        symptoms: ["High Fever (102°F+)", "Severe Headache", "Pain Behind Eyes", "Joint & Muscle Pain", "Skin Rash", "Nausea / Vomiting"],
        precautions: [
          "Drink plenty of fluids (ORS, coconut water, fresh juices) to prevent dehydration.",
          "Take complete bed rest and monitor platelet count daily.",
          "Use Paracetamol only for fever; strictly avoid Aspirin or Ibuprofen.",
          "Use mosquito repellents and nets to prevent further bites."
        ],
        doctors: [
          { name: "Dr. Vikas Suri", spec: "Internal Medicine & Infectious Diseases", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" },
          { name: "Dr. R.S. Bedi", spec: "Senior Consultant Physician", hospital: "Bedi Hospital, Sector 33-A, Chandigarh", phone: "+91-172-2662535", rating: "4.8" }
        ]
      },
      {
        id: "typhoid",
        name: "Typhoid / Bacterial Infection",
        symptoms: ["Prolonged Step-ladder Fever", "Weakness & Fatigue", "Stomach Pain", "Loss of Appetite", "Constipation or Diarrhea"],
        precautions: [
          "Consume only boiled or RO-purified water.",
          "Eat soft, easily digestible home-cooked food (khichdi, dal, curd).",
          "Complete the full prescribed antibiotic course without skipping.",
          "Avoid street food, raw salads, and outside cut fruits."
        ],
        doctors: [
          { name: "Dr. Navneet Sharma", spec: "Internal Medicine", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2756565", rating: "4.9" },
          { name: "Dr. Amitabh Parti", spec: "Internal Medicine Specialist", hospital: "Fortis Hospital, Sector 62, Mohali (Tricity)", phone: "+91-172-4692222", rating: "4.8" }
        ]
      }
    ]
  },
  {
    id: "respiratory",
    name: "Respiratory & ENT",
    icon: "🫁",
    desc: "Lungs, breathing, throat, sinus & allergies",
    diseases: [
      {
        id: "asthma",
        name: "Asthma / Bronchitis",
        symptoms: ["Shortness of Breath", "Wheezing Sound", "Chest Tightness", "Dry Cough (Worst at Night)", "Fatigue"],
        precautions: [
          "Always keep your rescue inhaler accessible.",
          "Avoid dust, smoke, cold air, and strong perfumes.",
          "Practice pursed-lip breathing and steam inhalation.",
          "Wear an N95 mask outdoors during high pollution or winter."
        ],
        doctors: [
          { name: "Dr. Digambar Behera", spec: "Pulmonology & Respiratory Medicine", hospital: "Fortis Hospital, Sector 62, Mohali", phone: "+91-172-4692222", rating: "4.9" },
          { name: "Dr. Ritesh Agarwal", spec: "Pulmonologist", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" }
        ]
      },
      {
        id: "sinus",
        name: "Sinusitis / Severe Cold & Flu",
        symptoms: ["Blocked / Runny Nose", "Facial Pressure", "Sore Throat", "Sneezing", "Mild Fever"],
        precautions: [
          "Take steam inhalation 2–3 times a day.",
          "Do warm salt-water gargles for throat relief.",
          "Stay hydrated with warm water and herbal tea.",
          "Avoid cold drinks, ice cream, and sudden AC temperature shifts."
        ],
        doctors: [
          { name: "Dr. Naresh K. Panda", spec: "ENT Specialist", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" },
          { name: "Dr. Ashok Gupta", spec: "Senior ENT Surgeon", hospital: "Fortis Hospital, Mohali", phone: "+91-172-5021222", rating: "4.8" }
        ]
      }
    ]
  },
  {
    id: "cardiac",
    name: "Cardiovascular (Heart)",
    icon: "❤️",
    desc: "Blood pressure, chest pain & heart health",
    diseases: [
      {
        id: "hypertension",
        name: "Hypertension (High BP)",
        symptoms: ["Morning Headache", "Dizziness", "Blurred Vision", "Rapid Heartbeat", "Nosebleeds (Severe)"],
        precautions: [
          "Reduce salt (sodium) intake to less than 5g per day.",
          "Walk briskly for 30 minutes daily and manage stress.",
          "Monitor BP morning and evening and log readings.",
          "Avoid caffeine, smoking, and processed/packaged foods."
        ],
        doctors: [
          { name: "Dr. Yash Paul Sharma", spec: "Head of Cardiology", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2756565", rating: "4.9" },
          { name: "Dr. R.K. Jaswal", spec: "Director Cardiology", hospital: "Fortis Hospital, Mohali", phone: "+91-172-4692222", rating: "4.9" }
        ]
      },
      {
        id: "angina",
        name: "Chest Pain / Cardiac Strain",
        symptoms: ["Heaviness in Chest", "Pain Radiating to Left Arm/Jaw", "Cold Sweats", "Breathlessness on Walking", "Nausea"],
        precautions: [
          "Stop all physical activity immediately and sit/lie down calmly.",
          "Do NOT ignore radiating chest pain—seek emergency ECG immediately.",
          "Avoid heavy meals and emotional exertion.",
          "Keep emergency contact numbers on speed dial."
        ],
        doctors: [
          { name: "Dr. Sudhir Varma", spec: "Interventional Cardiologist", hospital: "Max Super Speciality Hospital, Mohali", phone: "+91-172-5212000", rating: "4.8" },
          { name: "Dr. H.K. Bali", spec: "Chairman Cardiac Sciences", hospital: "Paras Hospital, Panchkula / Chandigarh", phone: "+91-172-5216666", rating: "4.9" }
        ]
      }
    ]
  },
  {
    id: "gastro",
    name: "Gastrointestinal (Digestive)",
    icon: "🩺",
    desc: "Stomach, acidity, liver & digestion issues",
    diseases: [
      {
        id: "gerd",
        name: "Gastritis / Acid Reflux (GERD)",
        symptoms: ["Burning Chest (Heartburn)", "Sour Belching", "Bloating & Gas", "Upper Stomach Pain", "Nausea"],
        precautions: [
          "Eat small, frequent meals instead of heavy meals.",
          "Do not lie down immediately; wait 2–3 hours after dinner.",
          "Avoid spicy, oily food, tea/coffee on an empty stomach.",
          "Drink cold milk or buttermilk for instant soothing."
        ],
        doctors: [
          { name: "Dr. Rakesh Kochhar", spec: "Gastroenterologist", hospital: "Fortis Hospital, Mohali", phone: "+91-172-4692222", rating: "4.9" },
          { name: "Dr. Usha Dutta", spec: "Head of Gastroenterology", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" }
        ]
      },
      {
        id: "food_poisoning",
        name: "Food Poisoning / Gastroenteritis",
        symptoms: ["Watery Diarrhea", "Abdominal Cramps", "Vomiting", "Dehydration & Dry Mouth", "Mild Fever"],
        precautions: [
          "Sip ORS solution after every loose motion to restore electrolytes.",
          "Follow the BRAT diet (Banana, Rice, Applesauce, Toast).",
          "Strictly avoid dairy, oily, and high-fiber foods for 48 hours.",
          "Consult a doctor if fever exceeds 101°F or dehydration worsens."
        ],
        doctors: [
          { name: "Dr. Arvind Sahni", spec: "Director Gastroenterology", hospital: "Fortis Hospital, Mohali", phone: "+91-172-4692222", rating: "4.8" },
          { name: "Dr. G.S. Kochhar", spec: "Gastro Specialist", hospital: "Landmark Hospital, Sector 33-C, Chandigarh", phone: "+91-172-5005555", rating: "4.7" }
        ]
      }
    ]
  },
  {
    id: "neuro",
    name: "Neurological & Mental Health",
    icon: "🧠",
    desc: "Migraine, nerves, sleep & stress disorders",
    diseases: [
      {
        id: "migraine",
        name: "Migraine / Chronic Headache",
        symptoms: ["Throbbing One-Sided Headache", "Sensitivity to Light & Sound", "Nausea", "Visual Aura / Flashing Lights", "Neck Stiffness"],
        precautions: [
          "Rest in a quiet, dark room with eyes closed.",
          "Apply a cold compress on your forehead or back of neck.",
          "Maintain a fixed sleep schedule and avoid skipping meals.",
          "Reduce screen glare and blue-light exposure."
        ],
        doctors: [
          { name: "Dr. Vivek Lal", spec: "Director & Head of Neurology", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" },
          { name: "Dr. Anurag Lamba", spec: "Senior Neurologist", hospital: "Paras Hospital, Tricity Chandigarh", phone: "+91-172-5216666", rating: "4.8" }
        ]
      },
      {
        id: "anxiety",
        name: "Stress, Anxiety & Insomnia",
        symptoms: ["Racing Thoughts", "Difficulty Sleeping", "Restlessness", "Fast Heartbeat", "Low Energy / Irritability"],
        precautions: [
          "Practice 4-7-8 deep breathing or 10 minutes of guided meditation.",
          "Cut off screens 45 minutes before bedtime.",
          "Limit caffeine after 2 PM and get 20 minutes of morning sunlight.",
          "Talk openly with a trusted friend, family member, or counselor."
        ],
        doctors: [
          { name: "Dr. Debasish Basu", spec: "Head of Psychiatry", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" },
          { name: "Dr. B.S. Chavan", spec: "Psychiatry & Mental Health", hospital: "GMCH, Sector 32, Chandigarh", phone: "+91-172-2601023", rating: "4.8" }
        ]
      }
    ]
  },
  {
    id: "ortho",
    name: "Orthopedic & Musculoskeletal",
    icon: "🦴",
    desc: "Bones, joints, back pain & sports injuries",
    diseases: [
      {
        id: "back_pain",
        name: "Cervical / Lower Back Spondylosis",
        symptoms: ["Stiff Neck or Lower Back", "Pain Radiating to Shoulders/Legs", "Numbness or Tingling", "Pain After Long Sitting"],
        precautions: [
          "Use an ergonomic chair and keep laptop screen at eye level.",
          "Take a 2-minute stretch break every 40 minutes of sitting.",
          "Apply warm compress to relax tight muscles.",
          "Avoid lifting heavy weights or bending forward suddenly."
        ],
        doctors: [
          { name: "Dr. Mandeep S. Dhillon", spec: "Head of Orthopedics", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" },
          { name: "Dr. Ramesh Sen", spec: "Director Orthopedics", hospital: "Max Hospital, Mohali / Chandigarh", phone: "+91-172-5212000", rating: "4.9" }
        ]
      }
    ]
  },
  {
    id: "endocrine",
    name: "Endocrine & Metabolic",
    icon: "🩸",
    desc: "Diabetes, thyroid & hormonal balance",
    diseases: [
      {
        id: "diabetes",
        name: "Type-2 Diabetes / Blood Sugar",
        symptoms: ["Excessive Thirst", "Frequent Urination", "Unexplained Fatigue", "Slow Healing Wounds", "Blurred Vision"],
        precautions: [
          "Follow a low-glycemic diet rich in fiber, salads, and whole grains.",
          "Walk for 15–20 minutes after lunch and dinner.",
          "Check fasting and post-meal blood sugar regularly.",
          "Strictly avoid sugary drinks, sweets, and refined flour (maida)."
        ],
        doctors: [
          { name: "Dr. Sanjay Bhadada", spec: "Head of Endocrinology", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" },
          { name: "Dr. K.P. Singh", spec: "Director Endocrinology & Diabetes", hospital: "Fortis Hospital, Mohali", phone: "+91-172-4692222", rating: "4.8" }
        ]
      }
    ]
  },
  {
    id: "derma",
    name: "Dermatology (Skin & Hair)",
    icon: "🧴",
    desc: "Allergies, eczema, acne & fungal infections",
    diseases: [
      {
        id: "eczema",
        name: "Skin Allergy / Eczema / Fungal",
        symptoms: ["Red Itchy Patches", "Dry Flaky Skin", "Rashes or Bumps", "Burning Sensation"],
        precautions: [
          "Keep the affected area clean, dry, and wear loose cotton clothes.",
          "Use fragrance-free moisturizer and mild soap.",
          "Do NOT apply random steroid creams without a dermatologist's advice.",
          "Avoid scratching to prevent secondary bacterial infection."
        ],
        doctors: [
          { name: "Dr. Sunil Dogra", spec: "Professor of Dermatology", hospital: "PGIMER, Sector 12, Chandigarh", phone: "+91-172-2747585", rating: "4.9" },
          { name: "Dr. Maleeka Sachdev", spec: "Senior Dermatologist", hospital: "Sector 18-D, Chandigarh", phone: "+91-172-2771818", rating: "4.8" }
        ]
      }
    ]
  }
];