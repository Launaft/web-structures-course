from django import template

register = template.Library()

@register.simple_tag
def param_replace(request, **kwargs):
	request_copy = request.GET.copy()

	for k, v in kwargs.items():
		request_copy[k] = v

	return request_copy.urlencode()