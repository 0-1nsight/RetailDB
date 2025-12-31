import spacy
from textblob import TextBlob
from keybert import KeyBERT
from gensim.corpora import Dictionary
from gensim.models.ldamodel import LdaModel
import pandas as pd

# Load the NLP model
nlp = spacy.load("en_core_web_sm")
kw_model = KeyBERT()

# Sample data
comments = [
    "Customer complained about slow delivery. The product quality is great, but the service was disappointing.",
    "The new feature is a hit! Customers love the updated design, and sales are up. The pricing is also very competitive.",
    "I had a tough time with a client who found the product's price too high. He wanted a discount and wasn't happy with the limited options.",
    "Everything went smoothly. The customer was satisfied with the product and the quick service. It was an easy sale."
]

# Create a DataFrame
df = pd.DataFrame(comments, columns=['Comment'])

# Preprocessing function
def preprocess_text(text):
    doc = nlp(text.lower())
    # Remove stopwords and punctuation, and lemmatize
    tokens = [token.lemma_ for token in doc if not token.is_stop and not token.is_punct]
    return " ".join(tokens)

# Apply preprocessing
df['Clean_Comment'] = df['Comment'].apply(preprocess_text)

# Extract Keywords (Tags)
df['Tags'] = df['Clean_Comment'].apply(lambda x: kw_model.extract_keywords(x, keyphrase_ngram_range=(1, 2), stop_words='english', use_mmr=True, diversity=0.5, top_n=3))

# Perform Sentiment Analysis
df['Sentiment_Score'] = df['Comment'].apply(lambda x: TextBlob(x).sentiment.polarity)

# Topic Modeling (LDA)
# Convert a collection of documents to a list of tokenized words
tokenized_comments = [comment.split() for comment in df['Clean_Comment']]
dictionary = Dictionary(tokenized_comments)
corpus = [dictionary.doc2bow(text) for text in tokenized_comments]

# Build the LDA model
lda_model = LdaModel(corpus=corpus, id2word=dictionary, num_topics=2, passes=10)

# Print the topics and their keywords
print("Topic Modeling Results:")
for idx, topic in lda_model.print_topics(-1):
    print(f"Topic: {idx} \nWords: {topic}")

print("\n")
print(df[['Comment', 'Tags', 'Sentiment_Score']])