.PHONY: prototype

prototype:
	python3 -m http.server 8000 --directory web/prototype
