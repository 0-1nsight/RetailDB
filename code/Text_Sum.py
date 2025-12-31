import re
from collections import defaultdict

# Raw text responses from the user
raw_text = """
players have been spending less than they normally do each draw resultin in the deline this is partly due to 16 VLT in the location 
This location located in the heart of spanish town ,election activties and back to school have impacted negative on the wow sales decline.
Comment from the retaler,she closed  earlier ,she observed less traffic traverse the area,she stated that,that side of spanish town since the election campaign get deserted after late evening and that impacted negativly on sales.
Location superviser  comment , old harbour is a strong JLP area , and people were more into jubulant mode ,less players come to buy and thathas impacted negativly on the wow sales decline. 
Supervisor stated week 36 was normal player behavior with nothing much out of the usual. She stated that some players who typically contribute to the MT games and the CP games did not pass trhrough the space. Theser are persons who collectively would spend up to $80,000 daily.
Operator hilighted that due to the election there was a lower player turn out in week 36 ,cashpot games took the biggest hit with a -18% decrease

Less players turned up and bet less due to election activities and back to school preparations. CP $-206,870/  - 8.37%, L $-10,100/ -18.33%, PINS $-41,076/ -8.23%.
Location closed half day on election day Sept 3rd.
Location closed half day on election day Sept 3rd.
Location closed half day on election day Sept 3rd.
The decrease is as a result of  less player patronage, due to  the election, causing the location to closed earlier than normal.
Location seeing a small decrease due to the  election.
Operators expressed that due to the general election last week some of there loyal players did not turn out to the location espically in the morning draws. Operator reported that the outlet was also closed a little earlier due to this change. 
Agent highlighted that the last minute back to school activities/ shopping would caused a few of his loyal customers to be out of the location which contributed to the slight decline in sales. 
Retailer advised the reason for the decline in sales was as a result of not opening on Sunday as well as having to close early on thursday for the the election votes. 
"""

# Define categories and associated keywords
categories = {
    "Any criminal events since the last visit?": ["crime", "robbery", "violence", "criminal"],
    "Any events relating to operator? e.g termination": ["termination", "operator", "staff", "employee"],
    "Any significant weather events since last visit?": ["rain", "storm", "hurricane", "flood", "weather"],
    "Economic events impacting foot traffic?": ["back to school", "shopping", "economic", "expenses"],
    "Event causing outage in inventory of our products?": ["inventory", "stockout", "out of stock"],
    "Events at location that affected operations?": ["closed", "early", "operation", "shutdown", "draws"],
    "Events relating to competition in/around location?": ["competition", "VLT", "rival", "other location"],
    "How frequently does the owner visit the location?": ["owner visit", "owner", "frequency"],
    "Other factors": ["jubulant", "celebration", "political", "campaign", "traffic", "players"],
    "Power/internet outage affect terminal function?": ["power outage", "internet", "terminal", "connectivity"],
    "Promotions for new game/features?": ["promotion", "new game", "feature", "advertisement"]
}

# Initialize dictionary to hold categorized responses
categorized_responses = defaultdict(list)

# Split raw text into individual responses
responses = [resp.strip() for resp in raw_text.split("\n") if resp.strip()]

# Categorize each response
for response in responses:
    matched = False
    for category, keywords in categories.items():
        if any(re.search(rf"\b{kw}\b", response, re.IGNORECASE) for kw in keywords):
            categorized_responses[category].append(response)
            matched = True
            break
    if not matched:
        categorized_responses["Other factors"].append(response)

# Print summary for each category
for category, items in categorized_responses.items():
    print(f"\n### {category} ###")
    for item in items:
        print(f"- {item}")

