from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/api/data', methods=['GET'])
def get_data():

    data = [
       { "name": "Jan", "sales": 4000, "target": 2400 },
       { "name": "Feb", "sales": 3000, "target": 2400 },
       { "name": "Mar", "sales": 2000, "target": 2400 },
       { "name": "Apr", "sales": 2780, "target": 2400 },
       { "name": "May", "sales": 1890, "target": 2400 },
       { "name": "Jun", "sales": 2390, "target": 2400 },
       { "name": "Jul", "sales": 3490, "target": 2400 },
       { "name": "Aug", "sales": 4000, "target": 2400 },
       { "name": "Sep", "sales": 3200, "target": 2400 },
       { "name": "Oct", "sales": 2800, "target": 2400 },
       { "name": "Nov", "sales": 3300, "target": 2400 },
       { "name": "Dec", "sales": 5000, "target": 3400 },
     ]

    # data = {
    #    'message': 'Hello from Flask!',
    #    'items': ['item1', 'item2', 'item3']
    # }
    return jsonify(data)

if __name__ == '__main__':
 app.run(debug=True)